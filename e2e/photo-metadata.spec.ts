import { expect, test } from "@playwright/test";
import { resetDatabase, signUp } from "./helpers";

test.beforeEach(async () => {
  await resetDatabase();
});

// Phones write where a photo was taken into the file. Small photos used to be
// sent as they were, since a new copy would not be smaller.
test("details hidden in a photo are gone before it leaves the browser", async ({ page }) => {
  // Keeps the bytes of every file the page sends
  await page.addInitScript(() => {
    const sent: Promise<string>[] = [];
    Object.assign(window, { sent });
    const realFetch = window.fetch;
    window.fetch = (input, init) => {
      if (init?.body instanceof FormData) {
        for (const value of init.body.values()) if (value instanceof File) sent.push(value.text());
      }
      return realFetch(input, init);
    };
  });
  await signUp(page);
  await page.goto("/paints");

  const jpeg = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 8;
    return canvas.toDataURL("image/jpeg", 0.1).split(",")[1];
  });
  const image = Buffer.from(jpeg, "base64");
  const details = Buffer.from("Exif\0\0taken-at-my-home");
  const length = details.length + 2;
  // An EXIF block goes right after the first two bytes of a JPEG
  const photo = Buffer.concat([image.subarray(0, 2), Buffer.from([0xff, 0xe1, length >> 8, length & 255]), details, image.subarray(2)]);

  await page.getByLabel("Photo of your paints").setInputFiles({ name: "paints.jpg", mimeType: "image/jpeg", buffer: photo });
  await page.getByRole("button", { name: "Scan paints" }).click();
  await expect(page.getByText("Example answer, no AI was called")).toBeVisible();

  const sent = await page.evaluate(() => Promise.all((window as unknown as { sent: Promise<string>[] }).sent));
  expect(sent).toHaveLength(1);
  expect(sent[0]).not.toContain("taken-at-my-home");
});

test("a file the browser can't read is refused", async ({ page }) => {
  await signUp(page);
  await page.goto("/paints");
  await page
    .getByLabel("Photo of your paints")
    .setInputFiles({ name: "photo.heic", mimeType: "image/heic", buffer: Buffer.from("not an image") });
  await page.getByRole("button", { name: "Scan paints" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "must be a JPEG, PNG or WebP image" })).toBeVisible();
});

test("every page links to how photos and data are handled", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("link", { name: "Your photos and data" }).click();
  await expect(page.getByRole("heading", { name: "Your photos and data", level: 1 })).toBeVisible();
});
