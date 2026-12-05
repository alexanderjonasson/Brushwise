import { feedbackSchema } from "@/lib/feedback";
import { mutedText, stagger } from "@/lib/ui";

type StoredFeedback = {
  overallScore: number;
  summary: string;
  areas: unknown;
  nextSteps: unknown;
  model: string;
};

// The JSON columns are checked against the same schema that shaped the AI's
// answer, so the page never renders something it doesn't understand.
const storedParts = feedbackSchema.pick({ areas: true, nextSteps: true });

export function scoreColor(score: number) {
  if (score >= 8) return { text: "text-success", fill: "bg-success" };
  if (score >= 5) return { text: "text-warning", fill: "bg-warning" };
  return { text: "text-danger", fill: "bg-danger" };
}

// Ten marks with the score filled in. Decorative: the number is next to it.
export function ScoreMarks({ score }: { score: number }) {
  const { fill } = scoreColor(score);
  return (
    <span aria-hidden="true" className="marks flex gap-0.5">
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} style={stagger(i)} className={`h-2.5 w-1.5 rounded-[1px] ${i < score ? fill : "bg-line"}`} />
      ))}
    </span>
  );
}

export function FeedbackView({ feedback }: { feedback: StoredFeedback }) {
  const parts = storedParts.safeParse({ areas: feedback.areas, nextSteps: feedback.nextSteps });
  const areas = parts.success ? parts.data.areas : [];
  const nextSteps = parts.success ? parts.data.nextSteps : [];
  const overall = scoreColor(feedback.overallScore);

  return (
    <section aria-label="AI feedback">
      <div className="flex items-end justify-between gap-3 border-b border-line pb-4">
        <div>
          <h3 className="font-semibold">AI feedback</h3>
          {feedback.model === "mock" && (
            <p className={`text-xs ${mutedText}`}>Example answer, no AI was called</p>
          )}
        </div>
        <p className="text-right leading-none">
          <span className={`text-4xl font-bold tabular-nums ${overall.text}`}>{feedback.overallScore}</span>
          <span className={`text-sm ${mutedText}`}> / 10</span>
        </p>
      </div>

      <p className="mt-4 leading-relaxed">{feedback.summary}</p>

      {areas.length > 0 && (
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {areas.map((area) => (
            <li key={area.area} className="py-3">
              <div className="flex items-center justify-between gap-3">
                <h4 className="font-semibold">{area.area}</h4>
                <span className="flex items-center gap-2.5">
                  <ScoreMarks score={area.score} />
                  <span className={`w-10 text-right text-sm font-semibold tabular-nums ${scoreColor(area.score).text}`}>
                    {area.score}/10
                  </span>
                </span>
              </div>
              <p className={`mt-1 text-sm ${mutedText}`}>{area.comment}</p>
              <p className="mt-1.5 text-sm">
                <span className="font-semibold">Try: </span>
                {area.tip}
              </p>
            </li>
          ))}
        </ul>
      )}

      {nextSteps.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-semibold">Practise next</h4>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm">
            {nextSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
