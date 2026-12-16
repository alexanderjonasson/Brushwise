import { type Page, expect } from "@playwright/test";
import { Client } from "pg";
import { testDatabaseUrl } from "./test-env";

// Empties every table in the test database, so each test starts from scratch
export async function resetDatabase() {
  const client = new Client({ connectionString: testDatabaseUrl });
  await client.connect();
  try {
    await client.query(
      `TRUNCATE "Feedback", "Photo", "Miniature", "AiRequest", "UserPaint", "Recipe", "BacklogItem", "session", "account", "verification", "user", "AccountCreation" CASCADE`,
    );
  } finally {
    await client.end();
  }
}

export async function signUp(page: Page, name = "Test Painter") {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(`${name.toLowerCase().replace(/\W+/g, "-")}-${crypto.randomUUID()}@example.com`);
  await page.getByLabel("Password").fill("a-long-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL("/collection");
}
