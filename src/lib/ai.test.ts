import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPaintingFeedback } from "./ai";
import { mockFeedback } from "./feedback";

vi.mock("server-only", () => ({}));

// Answers like Claude's API does, without calling it
function claudeAnswers(text: string, stopReason = "end_turn") {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        id: "msg_test",
        type: "message",
        role: "assistant",
        model: "test-model",
        content: [{ type: "text", text }],
        stop_reason: stopReason,
        stop_sequence: null,
        usage: { input_tokens: 1, output_tokens: 1 },
      }),
    ),
  );
}

beforeEach(() => {
  vi.stubEnv("AI_MODE", "live");
  vi.stubEnv("ANTHROPIC_API_KEY", "test");
  vi.spyOn(console, "error").mockImplementation(() => {});
  return () => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  };
});

describe("getPaintingFeedback", () => {
  it("returns the feedback", async () => {
    claudeAnswers(JSON.stringify(mockFeedback));
    expect(await getPaintingFeedback("https://example.test/a.jpg")).toEqual({
      status: "ok",
      data: mockFeedback,
      model: "test-model",
    });
  });

  it("gives an error instead of a score when the photo shows no painted miniature", async () => {
    claudeAnswers(JSON.stringify({ ...mockFeedback, isPaintedMiniature: false, overallScore: 1, areas: [], nextSteps: [] }));
    const result = await getPaintingFeedback("https://example.test/cat.jpg");
    expect(result).toMatchObject({ status: "error", error: expect.stringContaining("painted miniature") });
  });

  it.each([
    ["cut off midway", JSON.stringify(mockFeedback).slice(0, 40), "max_tokens"],
    ["not the agreed shape", '{"overallScore": 11}', "end_turn"],
  ])("gives an error, not a crash, when the answer is %s", async (_case, text, stopReason) => {
    claudeAnswers(text, stopReason);
    const result = await getPaintingFeedback("https://example.test/a.jpg");
    expect(result).toEqual({ status: "error", error: "The AI's answer was incomplete. Please try again." });
  });
});
