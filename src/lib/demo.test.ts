import { describe, expect, it } from "vitest";
import { demoData, demoEmail, demoExpiryCutoff, isDemoEmail } from "./demo";
import { getPaint } from "./paints";

describe("demo accounts", () => {
  it("recognises demo emails and nothing else", () => {
    expect(isDemoEmail(demoEmail("abc"))).toBe(true);
    expect(isDemoEmail("someone@example.com")).toBe(false);
    expect(isDemoEmail("demo-abc@demo.example.com.evil.com")).toBe(false);
  });

  it("expires accounts after 24 hours", () => {
    expect(demoExpiryCutoff(new Date("2026-12-04T12:00:00Z"))).toEqual(
      new Date("2026-12-03T12:00:00Z"),
    );
  });

  it("only starts with paints that exist", () => {
    for (const id of demoData.paintIds) {
      expect(getPaint(id), id).toBeDefined();
    }
  });

  it("leaves some of the recipe's paints missing, so that part of the page shows", () => {
    const recipePaints = new Set(demoData.recipe.steps.map((step) => step.paintId));
    const owned = new Set<string>(demoData.paintIds);
    expect([...recipePaints].some((id) => !owned.has(id))).toBe(true);
    expect([...recipePaints].some((id) => owned.has(id))).toBe(true);
  });
});
