"use client";

import { useState } from "react";
import { PaintSwatch } from "@/components/PaintSwatch";
import { brands, type Brand } from "@/lib/paints";
import type { RecipeStepView } from "@/lib/recipes";
import { focusRing, mutedText } from "@/lib/ui";

type View = "suggested" | Brand;

// The recipe's steps, with a switch to see the closest paint from each brand
export function RecipeSteps({ steps }: { steps: RecipeStepView[] }) {
  const [view, setView] = useState<View>("suggested");

  return (
    <section aria-labelledby="steps-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="steps-heading" className="text-xl font-semibold">
          Steps
        </h2>
        <div role="radiogroup" aria-label="Show paints from" className="flex flex-wrap rounded-md border border-line-strong p-0.5">
          {(["suggested", ...brands] as View[]).map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={view === option}
              onClick={() => setView(option)}
              className={`rounded-[5px] px-3 py-1 text-sm font-medium transition-colors ${focusRing} ${
                view === option ? "bg-accent text-on-accent" : "text-muted hover:text-ink"
              }`}>
              {option === "suggested" ? "As suggested" : option}
            </button>
          ))}
        </div>
      </div>
      {view !== "suggested" && (
        <p className={`mt-2 text-xs ${mutedText}`}>
          The closest {view} paint by colour and type. Matches are approximate.
        </p>
      )}

      <ol className="mt-4 divide-y divide-line border-y border-line">
        {steps.map((step, index) => {
          const paint = view === "suggested" ? step.paint : step.alternatives[view];
          return (
            <li key={index} className="grid grid-cols-[3.5rem_1fr] gap-4 py-4">
              {/* The paint comes first, the way a painting guide shows it */}
              <span className="flex flex-col items-center gap-1.5">
                {paint ?
                  <PaintSwatch paint={paint} size="lg" />
                : <span aria-hidden="true" className="size-14 rounded-full border border-dashed border-line-strong" />}
                <span className={`text-xs tabular-nums ${mutedText}`}>Step {index + 1}</span>
              </span>
              <div className="min-w-0">
                <p className={`text-sm ${mutedText}`}>
                  {step.stage[0].toUpperCase() + step.stage.slice(1)} on the {step.area.toLowerCase()}
                </p>
                {paint ?
                  <p className="mt-0.5 text-lg font-semibold">
                    {paint.name} <span className={`text-sm font-normal ${mutedText}`}>{paint.brand}</span>
                  </p>
                : <p className={`mt-0.5 ${mutedText}`}>No close match from {view}</p>}
                <p className="mt-1 text-sm">{step.instruction}</p>
                {view === "suggested" && (
                  <p className="mt-2 text-xs">
                    {step.owned ?
                      <span className="text-success">You own this</span>
                    : <span className="text-warning">
                        You don&apos;t own this
                        {step.ownedAlternative && `. The closest you have is ${step.ownedAlternative.name}`}
                      </span>
                    }
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
