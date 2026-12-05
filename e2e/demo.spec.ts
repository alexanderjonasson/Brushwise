import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { resetDatabase } from "./helpers";

test.beforeEach(async () => {
  await resetDatabase();
});

test("the demo opens a collection with a photo, its feedback and a way to try the coach", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try it without an account" }).click();
  await expect(page).toHaveURL("/collection");

  await expect(page.getByText("This is a demo account")).toBeVisible();
  const coach = page.getByRole("region", { name: "Try the AI coach on your own painting" });
  await expect(coach).toContainText("10 requests left today");

  await page.getByRole("link", { name: /Be'lakor/ }).first().click();
  await expect(page.getByRole("heading", { name: "Be'lakor", level: 1 })).toBeVisible();
  await expect(page.getByText("Blending").first()).toBeVisible();
});

test("the start page and the demo collection have no accessibility problems", async ({ page }) => {
  await page.goto("/");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.getByRole("button", { name: "Try it without an account" }).click();
  await expect(page).toHaveURL("/collection");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
