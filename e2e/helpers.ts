import { type Page, expect } from "@playwright/test";
import { Client } from "pg";
import { testDatabaseUrl } from "./test-env";

// Empties every table in the test database, so each test starts from scratch
export async function resetDatabase() {
  const client = new Client({ connectionString: testDatabaseUrl });
  await client.connect();
  try {
    await client.query(
      `TRUNCATE "Feedback", "Photo", "Miniature", "AiRequest", "UserPaint", "Recipe", "BacklogItem", "session", "account", "verification", "user", "AccountCreation", "SignInFailure" CASCADE`,
    );
  } finally {
    await client.end();
  }
}

export async function queryDatabase(sql: string, values: unknown[] = []) {
  const client = new Client({ connectionString: testDatabaseUrl });
  await client.connect();
  try {
    return (await client.query(sql, values)).rows;
  } finally {
    await client.end();
  }
}

// A photo without feedback. Uploading needs Vercel Blob, which the tests don't have.
export async function addPhoto(miniatureName: string) {
  await queryDatabase(
    `INSERT INTO "Photo" (id, url, pathname, "contentType", size, "miniatureId")
     SELECT 'test-photo', '/demo/belakor.jpg', 'demo/belakor.jpg', 'image/jpeg', 1, id FROM "Miniature" WHERE name = $1`,
    [miniatureName],
  );
}

// AI requests made today from this address, by some other account
export async function addAiRequests(ip: string, count: number) {
  const client = new Client({ connectionString: testDatabaseUrl });
  await client.connect();
  try {
    await client.query(`INSERT INTO "user" (id, name, email, "updatedAt") VALUES ('other', 'Other', 'other@example.com', now())`);
    await client.query(
      `INSERT INTO "AiRequest" (id, kind, ip, "userId", "createdAt")
       SELECT 'other-' || n, 'recipe', $1, 'other', now() AT TIME ZONE 'UTC' FROM generate_series(1, $2::int) n`,
      [ip, count],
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
