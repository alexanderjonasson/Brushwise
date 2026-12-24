import { type Locator, type Page, expect, test } from "@playwright/test";
import { ACCOUNTS_PER_IP_PER_HOUR } from "../src/lib/limits";
import { addPhoto, queryDatabase, resetDatabase, signUp } from "./helpers";

test.beforeEach(async () => {
  await resetDatabase();
});

// Clicks the button, but sends its request five times at the same moment
async function clickFiveTimesAtOnce(page: Page, button: Locator) {
  const answers = new Promise<string[]>((resolve) => {
    void page.route("**/*", async (route) => {
      const request = route.request();
      if (request.method() !== "POST") return route.continue();
      const headers = await request.allHeaders();
      delete headers["content-length"];
      const responses = await Promise.all(
        Array.from({ length: 5 }, () =>
          page.request.post(request.url(), { headers, data: request.postDataBuffer()! }),
        ),
      );
      resolve(await Promise.all(responses.map((response) => response.text())));
      await route.fulfill({ response: responses[0] });
    });
  });
  await button.click();
  return answers;
}

test("starting five models at once takes five out of the box, and no more than it holds", async ({ page }) => {
  await signUp(page);
  await page.goto("/backlog");
  for (const [name, models] of [["Big box", "7"], ["Small box", "3"]]) {
    await page.getByLabel("Box or kit").fill(name);
    await page.getByLabel("Models").fill(models);
    await page.getByRole("button", { name: "Add to pile of shame" }).click();
    await expect(page.getByRole("button", { name: `Start painting one model from ${name}` })).toBeVisible();
  }

  await clickFiveTimesAtOnce(page, page.getByRole("button", { name: "Start painting one model from Big box" }));
  expect(await queryDatabase(`SELECT quantity FROM "BacklogItem" WHERE name = 'Big box'`)).toEqual([{ quantity: 2 }]);
  expect(await queryDatabase(`SELECT count(*)::int FROM "Miniature" WHERE name = 'Big box'`)).toEqual([{ count: 5 }]);

  await page.unrouteAll();
  await page.reload();
  await clickFiveTimesAtOnce(page, page.getByRole("button", { name: "Start painting one model from Small box" }));
  expect(await queryDatabase(`SELECT quantity FROM "BacklogItem" WHERE name = 'Small box'`)).toEqual([]);
  expect(await queryDatabase(`SELECT count(*)::int FROM "Miniature" WHERE name = 'Small box'`)).toEqual([{ count: 3 }]);
});

test("asking for feedback five times at once uses one AI request", async ({ page }) => {
  await signUp(page);
  await page.getByRole("combobox", { name: "Name" }).fill("Hive Tyrant");
  await page.getByRole("button", { name: "Add miniature" }).click();
  await page.getByRole("link", { name: /Hive Tyrant/ }).first().click();
  await expect(page.getByRole("heading", { name: "Hive Tyrant", level: 1 })).toBeVisible();
  await addPhoto("Hive Tyrant");
  await page.reload();

  await clickFiveTimesAtOnce(page, page.getByRole("button", { name: "Get AI feedback" }));
  expect(await queryDatabase(`SELECT count(*)::int FROM "AiRequest"`)).toEqual([{ count: 1 }]);
  expect(await queryDatabase(`SELECT count(*)::int FROM "Feedback"`)).toEqual([{ count: 1 }]);
});

test("five new accounts at once can't share the last place for an address", async ({ browser }) => {
  const ip = "203.0.113.7";
  await queryDatabase(
    `INSERT INTO "AccountCreation" (id, ip, "createdAt")
     SELECT 'earlier-' || n, $1, now() AT TIME ZONE 'UTC' FROM generate_series(1, $2::int) n`,
    [ip, ACCOUNTS_PER_IP_PER_HOUR - 1],
  );
  const page = await (await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": ip } })).newPage();
  await page.goto("/");
  const answers = await clickFiveTimesAtOnce(page, page.getByRole("button", { name: "Try it without an account" }));

  expect(answers.filter((text) => text.includes("Too many new accounts")).length).toBeGreaterThanOrEqual(4);
  const [{ count }] = await queryDatabase(`SELECT count(*)::int FROM "user"`);
  expect(count).toBeLessThanOrEqual(1);
});
