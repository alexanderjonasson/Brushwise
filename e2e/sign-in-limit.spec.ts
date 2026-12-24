import { type Page, expect, test } from "@playwright/test";
import { resetDatabase } from "./helpers";

const email = "kim@example.test";
const password = "a-long-password";

test.beforeEach(async ({ page }) => {
  await resetDatabase();
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Kim");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL("/collection");
  await page.context().clearCookies();
});

async function trySignIn(page: Page, pass: string) {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(pass);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}

test("after 5 wrong passwords even the right one is refused for a while", async ({ page }) => {
  for (let i = 0; i < 5; i++) {
    await trySignIn(page, "wrong-password");
    await expect(page.getByRole("alert").filter({ hasText: "Wrong email or password" })).toBeVisible();
  }
  await trySignIn(page, password);
  await expect(page.getByRole("alert").filter({ hasText: "Too many failed sign-ins" })).toBeVisible();
  await expect(page).toHaveURL("/sign-in");
});

test("guesses sent at the same moment can't get past the limit", async ({ page }) => {
  const [guess] = await Promise.all([
    page.waitForRequest((request) => request.method() === "POST"),
    trySignIn(page, "wrong-password"),
  ]);
  await expect(page.getByRole("alert").filter({ hasText: "Wrong email or password" })).toBeVisible();

  // The same request 15 times at once. The first guess above was one of the 5.
  const headers = await guess.allHeaders();
  delete headers["content-length"];
  const answers = await Promise.all(
    Array.from({ length: 15 }, async () =>
      (await page.request.post(guess.url(), { headers, data: guess.postDataBuffer()! })).text(),
    ),
  );
  expect(answers.filter((text) => text.includes("Wrong email or password")).length).toBeLessThanOrEqual(4);
  expect(answers.filter((text) => text.includes("Too many failed sign-ins")).length).toBeGreaterThanOrEqual(11);
});

test("a successful sign-in clears earlier wrong passwords", async ({ page }) => {
  for (let round = 0; round < 2; round++) {
    for (let i = 0; i < 4; i++) {
      await trySignIn(page, "wrong-password");
      await expect(page.getByRole("alert").filter({ hasText: "Wrong email or password" })).toBeVisible();
    }
    await trySignIn(page, password);
    await expect(page).toHaveURL("/collection");
    await page.context().clearCookies();
  }
});
