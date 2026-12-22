import { expect, test } from "@playwright/test";
import { baseURL } from "./test-env";

// Pages with one-click actions (delete, start painting) must not load inside
// another site's frame, where a hidden button could be clicked for you
test("pages refuse to be framed by other sites", async ({ request }) => {
  for (const path of ["/", "/sign-in", "/collection"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    const headers = response.headers();
    expect(headers["x-frame-options"], path).toBe("DENY");
    expect(headers["content-security-policy"], path).toContain("frame-ancestors 'none'");
    expect(headers["x-content-type-options"], path).toBe("nosniff");
    expect(headers["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
  }
});

// Accounts made this way would skip the limit per address, and every account
// comes with its own AI requests
test("accounts can't be made or changed through Better Auth's own endpoints", async ({ request }) => {
  const account = { name: "Bot", email: "bot@example.test", password: "test-password-123" };
  for (const path of ["sign-up/email", "sign-in/email", "delete-user"]) {
    const response = await request.post(`/api/auth/${path}`, { data: account, headers: { Origin: baseURL } });
    expect(response.status(), path).toBe(405);
  }
});
