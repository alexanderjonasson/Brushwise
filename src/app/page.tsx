import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DemoButton } from "@/components/DemoButton";
import { FeedbackView, ScoreMarks, scoreColor } from "@/components/FeedbackView";
import { PaintSwatch } from "@/components/PaintSwatch";
import { getSession } from "@/lib/dal";
import { exampleFeedback } from "@/lib/example-feedback";
import { getPaint } from "@/lib/paints";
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

// A classic blue armour scheme, with real paints from the catalogue
const exampleScheme = [
  { stage: "Basecoat", paintId: "citadel-macragge-blue" },
  { stage: "Shade", paintId: "citadel-nuln-oil" },
  { stage: "Layer", paintId: "citadel-calgar-blue" },
  { stage: "Highlight", paintId: "citadel-fenrisian-grey" },
].flatMap(({ stage, paintId }) => {
  const paint = getPaint(paintId);
  return paint ? [{ stage, paint }] : [];
});

// The life of a miniature, and what Brushwise does at each stage. The colours
// are the three drops in the logo, and orange for the finished model.
const journey = [
  {
    title: "In the pile",
    color: "#0d407f",
    text: "Photograph a box and AI reads the kit and how many models it holds. It waits in your pile of shame until you start one.",
  },
  {
    title: "On the desk",
    color: "#9a1115",
    text: "Started models move to your collection. Ask for a scheme and get it step by step with the paints on your rack, in Citadel, Vallejo or Army Painter.",
  },
  {
    title: "Under the lamp",
    color: "#c39e5a",
    text: "Photograph your work. Claude scores each part of the paint job and gives you one thing to try on the next model.",
  },
  {
    title: "On the shelf",
    color: "#f28b3b",
    text: "Every photo is kept, so you can scroll back through a model and see how far your painting has come.",
  },
];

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
      <Link href="/sign-up" className={button("secondary", "lg")}>
        Create an account
      </Link>
    </>
  );
}

export default function Home() {
  const overall = scoreColor(exampleFeedback.overallScore);

  return (
    <main className="w-full">
      <section className="critique mx-auto grid w-full max-w-6xl 2xl:max-w-7xl gap-x-12 gap-y-10 px-4 pt-12 pb-20 sm:pt-16 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <h1 style={stagger(0)} className="lift text-4xl leading-[1.02] font-extrabold tracking-[-0.02em] text-balance sm:text-6xl">
          Paint better miniatures, one photo at a time
        </h1>
        <div className="lg:self-end">
          <p style={stagger(1)} className={`lift max-w-[44ch] text-lg leading-relaxed ${mutedText}`}>
            Brushwise keeps track of your collection and gives you honest,
            practical feedback on every paint job, so you always know what to
            practise next.
          </p>
          <div style={stagger(2)} className="lift mt-8 flex flex-wrap gap-3">
            <Suspense fallback={<span className="h-12" />}>
              <HeroActions />
            </Suspense>
          </div>
          <p style={stagger(3)} className={`lift mt-3 text-sm ${mutedText}`}>
            The demo opens with example miniatures, paints and a recipe.
          </p>
        </div>

        <figure className="lg:mt-6">
          <div className="unveil relative overflow-hidden rounded-xl">
            <Image
              src="/demo/belakor.jpg"
              width={1000}
              height={902}
              alt="A painted Be'lakor miniature with blue-grey skin, red and purple wings and a blue flame sword, on a lava base"
              priority
              sizes="(min-width: 1024px) 34rem, 100vw"
              className="w-full"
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
          </div>
          <figcaption className={`mt-3 text-sm ${mutedText}`}>
            My Be&apos;lakor, and what the coach said about it.
          </figcaption>
        </figure>

        <div className="lg:mt-6 lg:self-center">
          <p className="flex items-baseline gap-3 border-b border-line pb-4">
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
          <a href="#feedback-heading" className={`mt-4 inline-block text-sm ${link}`}>
            Read what it wrote
          </a>
        </div>
      </section>

      <section aria-labelledby="feedback-heading" className="mx-auto w-full max-w-6xl 2xl:max-w-7xl scroll-mt-8 px-4 pb-20">
        <div className="grid items-start gap-10 md:grid-cols-[1fr_1.6fr]">
          <div className="md:sticky md:top-8">
            <h2 id="feedback-heading" className="text-3xl font-extrabold tracking-tight">
              Feedback a painter can use
            </h2>
            <p className={`mt-3 leading-relaxed ${mutedText}`}>
              Not &ldquo;looks great&rdquo;. Every area gets a score, what
              works, and one concrete thing to try next time. This is the real
              answer for the photo above, cut short after three areas.
            </p>
          </div>
          <div className={`reveal ${card}`}>
            <FeedbackView feedback={feedbackPreview} />
          </div>
        </div>
      </section>

      <section aria-labelledby="recipes-heading" className="bg-surface">
        <div className="mx-auto grid w-full max-w-6xl 2xl:max-w-7xl gap-10 px-4 py-20 md:grid-cols-[1fr_1.4fr] md:items-center">
          <div>
            <h2 id="recipes-heading" className="text-3xl font-extrabold tracking-tight">
              Recipes from the paints you own
            </h2>
            <p className={`mt-3 leading-relaxed ${mutedText}`}>
              Scan your paint rack, then ask for a scheme. You get it step by
              step with the paints you have, what&apos;s missing, and what you
              can mix instead.
            </p>
          </div>
          <ol aria-label="Example: blue armour" className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {exampleScheme.map(({ stage, paint }, i) => (
              <li key={paint.id} style={stagger(i)} className="drop relative flex flex-col items-start">
                {/* The line between the pots shows the order */}
                {i < exampleScheme.length - 1 && (
                  <span aria-hidden="true" className="draw-line absolute top-7 left-14 hidden h-px w-[calc(100%-2rem)] bg-line-strong sm:block" />
                )}
                <PaintSwatch paint={paint} size="lg" />
                <span className={`mt-3 text-sm ${mutedText}`}>{stage}</span>
                <span className="font-semibold">{paint.name}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="journey-heading" className="mx-auto w-full max-w-6xl 2xl:max-w-7xl px-4 py-20">
        <h2 id="journey-heading" className="max-w-[20ch] text-3xl font-extrabold tracking-tight">
          From the pile of shame to the shelf
        </h2>
        <ol className="journey relative mt-12 grid gap-10 pl-8 sm:grid-cols-4 sm:gap-8 sm:pl-0">
          {/* The track the model travels along, drawn as you scroll */}
          <span aria-hidden="true" className="track absolute top-0 bottom-0 left-[7px] w-0.5 bg-line-strong sm:top-[7px] sm:right-0 sm:bottom-auto sm:left-0 sm:h-0.5 sm:w-auto" />
          {journey.map((stage, i) => (
            <li key={stage.title} style={stagger(i)} className="relative sm:pt-10">
              <span
                aria-hidden="true"
                style={{ backgroundColor: stage.color }}
                className="stop absolute top-1 -left-8 size-4 rounded-full ring-4 ring-bg sm:top-0 sm:left-0"
              />
              <h3 className="text-lg font-bold">{stage.title}</h3>
              <p className={`mt-2 leading-relaxed ${mutedText}`}>{stage.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="border-t border-line">
        <p className={`mx-auto w-full max-w-6xl 2xl:max-w-7xl px-4 py-6 text-sm ${mutedText}`}>
          Built by Alexander Jonasson with Next.js, PostgreSQL and the Claude API.{" "}
          <a href="https://github.com/alexanderjonasson/Brushwise" className={link}>
            Source code on GitHub
          </a>
        </p>
      </footer>
    </main>
  );
}
