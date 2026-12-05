// Settings shared by the Playwright config and the tests. The tests use
// their own database, so they never touch your real data.
import "dotenv/config";

function getTestDatabaseUrl() {
  // In CI the URL is given directly
  if (process.env.TEST_DATABASE_URL) return process.env.TEST_DATABASE_URL;

  // Locally: the same Postgres server as the app, in a database of its own
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing in .env");
  const url = new URL(process.env.DATABASE_URL);
  url.pathname = "/brushwise_test";
  return url.toString();
}

export const testDatabaseUrl = getTestDatabaseUrl();
export const testPort = 3102;
export const baseURL = `http://localhost:${testPort}`;
