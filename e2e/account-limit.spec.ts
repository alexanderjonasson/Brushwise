import { expect, test } from "@playwright/test";
import { ACCOUNTS_PER_IP_PER_HOUR, DAILY_AI_LIMIT_PER_IP } from "../src/lib/limits";
import { addAiRequests, resetDatabase } from "./helpers";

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

test("new accounts from the same address share its AI requests for the day", async ({ browser }) => {
  // One left for this address, whoever asks
  await addAiRequests("203.0.113.7", DAILY_AI_LIMIT_PER_IP - 1);
  const recipePage = async (ip: string) => {
    const context = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": ip } });
    const page = await context.newPage();
    await page.goto("/");
    await page.getByRole("button", { name: "Try it without an account" }).click();
    await expect(page).toHaveURL("/collection");
    await page.goto("/recipes");
    await page.getByLabel("What are you painting?").fill("Abaddon the Despoiler");
    return page;
  };

  // Both pages are open while there is still one left
  const first = await recipePage("203.0.113.7");
  const second = await recipePage("203.0.113.7");
  await first.getByRole("button", { name: "Create recipe" }).click();
  await expect(first).toHaveURL(/\/recipes\/.+/);
  await second.getByRole("button", { name: "Create recipe" }).click();
  await expect(second.getByRole("alert").filter({ hasText: "No AI requests are left" })).toBeVisible();

  // Another address is not affected
  const other = await recipePage("198.51.100.4");
  await other.getByRole("button", { name: "Create recipe" }).click();
  await expect(other).toHaveURL(/\/recipes\/.+/);
});
