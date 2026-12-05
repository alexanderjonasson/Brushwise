import { expect, test } from "@playwright/test";
import { resetDatabase, signUp } from "./helpers";

test.beforeEach(async () => {
  await resetDatabase();
});

test("add a miniature and mark it as done", async ({ page }) => {
  await signUp(page);
  await expect(page.getByText("No miniatures yet")).toBeVisible();

  await page.getByRole("combobox", { name: "Name" }).fill("Hive Tyrant");
  await page.getByRole("button", { name: "Add miniature" }).click();

  await page.getByRole("link", { name: /Hive Tyrant/ }).first().click();
  await expect(page.getByRole("heading", { name: "Hive Tyrant", level: 1 })).toBeVisible();

  await page.getByRole("combobox", { name: "Status for Hive Tyrant" }).selectOption({ label: "Done" });
  await page.reload();
  await expect(page.getByRole("combobox", { name: "Status for Hive Tyrant" })).toHaveValue("DONE");
});

test("nobody can open someone else's miniature", async ({ page, browser }) => {
  await signUp(page, "Owner");
  await page.getByRole("combobox", { name: "Name" }).fill("Secret Project");
  await page.getByRole("button", { name: "Add miniature" }).click();
  await page.getByRole("link", { name: /Secret Project/ }).first().click();
  await expect(page.getByRole("heading", { name: "Secret Project", level: 1 })).toBeVisible();
  const url = page.url();

  const other = await (await browser.newContext()).newPage();
  await signUp(other, "Someone Else");
  await other.goto(url);
  await expect(other.getByRole("heading", { name: "Nothing on the desk here" })).toBeVisible();
  await expect(other.getByText("Secret Project")).toHaveCount(0);
});

test("a signed out visitor is sent to sign in", async ({ page }) => {
  await page.goto("/collection");
  await expect(page).toHaveURL(/\/sign-in/);
});
