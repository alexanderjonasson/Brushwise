import { expect, test } from "@playwright/test";
import { ACCOUNTS_PER_IP_PER_HOUR } from "../src/lib/limits";
import { resetDatabase } from "./helpers";

test.beforeEach(async () => {
  await resetDatabase();
});

// Every demo account gets its own AI allowance, so one script making accounts
// could use up the whole app's daily AI limit
test("one address can only start a few demo accounts an hour", async ({ browser }) => {
  const startDemo = async (ip: string) => {
    const context = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": ip } });
    const page = await context.newPage();
    await page.goto("/");
    await page.getByRole("button", { name: "Try it without an account" }).click();
    return page;
  };

  for (let i = 0; i < ACCOUNTS_PER_IP_PER_HOUR; i++) {
    await expect(await startDemo("203.0.113.7")).toHaveURL("/collection");
  }

  const refused = await startDemo("203.0.113.7");
  await expect(refused.getByRole("alert").filter({ hasText: "Too many new accounts" })).toBeVisible();
  await expect(refused).toHaveURL("/");

  // Someone else is not affected
  await expect(await startDemo("198.51.100.4")).toHaveURL("/collection");
});
