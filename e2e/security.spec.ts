import { expect, test } from "@playwright/test";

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
