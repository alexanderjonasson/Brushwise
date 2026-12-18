import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DemoButton } from "@/components/DemoButton";
import { FeedbackView, ScoreMarks, scoreColor } from "@/components/FeedbackView";
import { Loupe } from "@/components/Loupe";
import { RecipeSteps } from "@/components/RecipeSteps";
import { getSession } from "@/lib/dal";
import { exampleFeedback } from "@/lib/example-feedback";
import { demoData } from "@/lib/demo";
import { paints } from "@/lib/paints";
import { buildRecipeView } from "@/lib/recipes";
import { button, card, link, mutedText, stagger } from "@/lib/ui";

// The first areas of the real answer are enough to show what feedback looks like
const feedbackPreview = {
  ...exampleFeedback,
  areas: exampleFeedback.areas.slice(0, 3),
  nextSteps: exampleFeedback.nextSteps.slice(0, 2),
};

// Where on the photo each area of the feedback is about, in percent
const pins: Record<string, { x: number; y: number }> = {
  Blending: { x: 25, y: 27 },
  Highlights: { x: 45, y: 38 },
  Shading: { x: 50, y: 60 },
  Details: { x: 66, y: 29 },
  Basing: { x: 38, y: 84 },
};

const critique = exampleFeedback.areas.filter((area) => area.area in pins);

// The first steps of the demo recipe: whole model, armour and trim, with one
// paint the demo rack doesn't have
const recipePreview = buildRecipeView(demoData.recipe.steps.slice(0, 5), [...demoData.paintIds], paints);

// Reads the session cookie, so it renders per request inside <Suspense>
async function HeroActions() {
  const session = await getSession();

  if (session) {
    return (
      <Link href="/collection" className={button("primary", "lg")}>
        Go to your collection
      </Link>
    );
  }

  return (
    <>
      <DemoButton primary />
      <Link href="/sign-up" className={`self-center text-sm ${link}`}>
        or create an account
      </Link>
    </>
  );
}

export default function Home() {
  const overall = scoreColor(exampleFeedback.overallScore);

  return (
    <main className="w-full">
      {/* The start page is a critique of a painted model: the photo leads,
          and beside it the coach's sheet with the title, the scores and the
          way in. Pointing at a score lights up its pin on the photo. */}
      <section className="critique grid w-full border-b border-line lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        {/* The photo runs to the edge of the window, as large as the screen allows */}
        <figure className="relative self-start">
          <Loupe src="/demo/belakor.jpg" className="unveil relative overflow-hidden">
            <Image
              src="/demo/belakor.jpg"
              width={1000}
              height={902}
              alt="A painted Be'lakor miniature with blue-grey skin, red and purple wings and a blue flame sword, on a lava base"
              priority
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="block w-full"
            />
            {critique.map((area, i) => (
              <span
                key={area.area}
                data-pin={i + 1}
                aria-hidden="true"
                style={{ ...stagger(i), left: `${pins[area.area].x}%`, top: `${pins[area.area].y}%` }}
                className="pin absolute flex size-8 -translate-x-1/2 -translate-y-1/2 cursor-default items-center justify-center rounded-full bg-bg/85 text-sm font-bold text-ink ring-2 ring-ink/80 backdrop-blur-sm transition-[scale,background-color,color] duration-200">
                {i + 1}
                {/* What the pin is about, shown while it or its score is pointed at */}
                <span className="pin-label pointer-events-none absolute top-1/2 left-full ml-2 -translate-y-1/2 rounded-md bg-bg/90 px-2 py-1 text-xs font-semibold whitespace-nowrap text-ink opacity-0 backdrop-blur-sm transition-opacity duration-200">
                  {area.area} {area.score}/10
                </span>
              </span>
            ))}
          </Loupe>
          <figcaption className="absolute bottom-0 left-0 rounded-tr-lg bg-bg/80 px-4 py-2 text-sm text-ink backdrop-blur-sm">
            My Be&apos;lakor, and what the coach said about it.
            <span className={`hidden pointer-fine:inline ${mutedText}`}> Point at it to look closer.</span>
          </figcaption>
        </figure>

        <div className="self-center px-5 py-10 sm:px-8 lg:px-12 xl:px-16 2xl:max-w-3xl">
          <h1 style={stagger(0)} className="lift text-3xl leading-[1.05] font-extrabold tracking-[-0.02em] text-balance sm:text-4xl">
            Paint better miniatures, one photo at a time
          </h1>
          <p style={stagger(1)} className={`lift mt-4 max-w-[44ch] leading-relaxed ${mutedText}`}>
            Photograph a finished model and a coach scores each part of the paint job, says what
            works, and gives you one thing to try next. Brushwise also keeps your collection, your
            pile of shame and your paints.
          </p>

          <p className="mt-8 flex items-baseline gap-3 border-b border-line pb-4">
            <span
              aria-hidden="true"
              style={{ "--score": exampleFeedback.overallScore } as CSSProperties}
              className={`count text-5xl font-extrabold tabular-nums ${overall.text}`}
            />
            <span className="sr-only">{exampleFeedback.overallScore}</span>
            <span className={mutedText}>out of 10 overall</span>
          </p>
          <ol aria-label="Scores for each part of the paint job" className="divide-y divide-line">
            {critique.map((area, i) => (
              <li
                key={area.area}
                data-area={i + 1}
                className="flex cursor-default items-center gap-4 py-2.5">
                <span className={`w-5 text-sm tabular-nums ${mutedText}`}>{i + 1}</span>
                <span className="flex-1 font-semibold">{area.area}</span>
                <ScoreMarks score={area.score} />
                <span className={`w-6 text-right font-semibold tabular-nums ${scoreColor(area.score).text}`}>{area.score}</span>
              </li>
            ))}
          </ol>
          <a href="#feedback-heading" className={`mt-3 inline-block text-sm ${link}`}>
            Read what it wrote
          </a>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Suspense fallback={<span className="h-12" />}>
              <HeroActions />
            </Suspense>
          </div>
        </div>
      </section>

      {/* The rest of the sheet, side by side on wide screens: what the coach
          wrote, and a recipe to act on it */}
      <div className="mx-auto grid w-full max-w-[96rem] items-start gap-x-12 gap-y-16 px-5 py-16 sm:px-8 lg:px-12 xl:grid-cols-2 xl:py-20">
      <section aria-labelledby="feedback-heading" className="scroll-mt-8">
        <h2 id="feedback-heading" className="text-2xl font-extrabold tracking-tight">
          What it wrote
        </h2>
        <p className={`mt-2 ${mutedText}`}>
          Not &ldquo;looks great&rdquo;. The real answer for the photo above, cut short after three areas.
        </p>
        <div className={`mt-6 ${card}`}>
          <FeedbackView feedback={feedbackPreview} />
        </div>
      </section>

      {/* The demo's own recipe against the demo's paint rack, in the component the app uses */}
      <section aria-labelledby="recipe-heading">
        <h2 id="recipe-heading" className="text-2xl font-extrabold tracking-tight">
          And a recipe from the paints you own
        </h2>
        <p className={`mt-2 ${mutedText}`}>
          The demo&apos;s scheme for Abaddon, checked against the demo&apos;s paint rack: which paints you
          own and which you would need. Switch brand to see the nearest match in each range.
        </p>
        <div className={`mt-6 ${card}`}>
          <RecipeSteps steps={recipePreview} />
        </div>
      </section>
      </div>

      <footer className="border-t border-line">
        <p className={`mx-auto w-full max-w-[96rem] px-5 py-6 text-sm sm:px-8 lg:px-12 ${mutedText}`}>
          The feedback and the paint scans come from the Claude API; everything else is Next.js and
          PostgreSQL.{" "}
          <a href="https://github.com/alexanderjonasson/Brushwise" className={link}>
            Read the code
          </a>
        </p>
      </footer>
    </main>
  );
}
