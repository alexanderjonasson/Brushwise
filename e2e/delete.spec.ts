import { expect, test } from "@playwright/test";
import { resetDatabase, signUp } from "./helpers";

test.beforeEach(async () => {
  await resetDatabase();
});

test("deleting a miniature asks first, and cancelling keeps it", async ({ page }) => {
  await signUp(page);
  await page.getByRole("combobox", { name: "Name" }).fill("Hive Tyrant");
  await page.getByRole("button", { name: "Add miniature" }).click();
  await page.getByRole("link", { name: /Hive Tyrant/ }).first().click();
  const heading = page.getByRole("heading", { name: "Hive Tyrant", level: 1 });
  await expect(heading).toBeVisible();

  const questions: string[] = [];
  page.once("dialog", (dialog) => {
    questions.push(dialog.message());
    void dialog.dismiss();
  });
  await page.getByRole("button", { name: "Delete Hive Tyrant" }).click();
  expect(questions[0]).toContain("Hive Tyrant");
  await page.reload();
  await expect(heading).toBeVisible();

  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Delete Hive Tyrant" }).click();
  await expect(page).toHaveURL("/collection");
  await expect(page.getByText("No miniatures yet")).toBeVisible();
});
