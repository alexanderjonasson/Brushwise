import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DemoButton } from "@/components/DemoButton";
import { FeedbackView } from "@/components/FeedbackView";
import { PaintSwatch } from "@/components/PaintSwatch";
import { getSession } from "@/lib/dal";
import { exampleFeedback } from "@/lib/example-feedback";
import { getPaint } from "@/lib/paints";
import belakor from "@/assets/belakor.jpg";
import { button, card, link, mutedText, stagger } from "@/lib/ui";

// The first areas of the real answer are enough to show what feedback looks like
const feedbackPreview = {
  ...exampleFeedback,
  areas: exampleFeedback.areas.slice(0, 3),
  nextSteps: exampleFeedback.nextSteps.slice(0, 2),
};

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

const steps = [
  {
    title: "Add your miniatures",
    text: "Search Warhammer, Middle-earth, Star Wars and D&D miniatures, and Brushwise fills in the faction. Track each one from unpainted to done.",
  },
  {
    title: "Photograph your work",
    text: "Upload a photo from your phone. It's shrunk in the browser first, so even large photos upload fast.",
  },
  {
    title: "Get feedback",
    text: "Claude scores your basecoat, shading, highlights and more, with a concrete tip for each.",
  },
];

const more = [
  ["Your pile of shame, tamed", "Photograph a box and AI reads what's in it and how many models. Start one, and it moves to your collection."],
  ["Citadel, Vallejo or Army Painter", "Switch any recipe to the brand you prefer and see the closest match for every step."],
  ["Progress over time", "Every photo of a miniature is kept, so you can see how your painting improves."],
  ["Your whole collection", "See at a glance how many miniatures are unpainted, in progress and done."],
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
        Create a free account
      </Link>
    </>
  );
}

export default function Home() {
  return (
    <main className="w-full">
      <section className="mx-auto grid w-full max-w-5xl items-start gap-12 px-4 pt-14 pb-16 sm:pt-20 lg:grid-cols-[1fr_30rem]">
        <div className="lg:pt-6">
          <h1 style={stagger(0)} className="lift text-4xl leading-[1.05] font-extrabold tracking-[-0.02em] text-balance sm:text-6xl">
            Paint better miniatures, one photo at a time
          </h1>
          <p style={stagger(1)} className={`lift mt-6 max-w-[46ch] text-lg leading-relaxed ${mutedText}`}>
            Brushwise keeps track of your collection and gives you honest,
            practical feedback on every paint job, so you always know what to
            practise next.
          </p>
          <div style={stagger(2)} className="lift mt-8 flex flex-wrap gap-3">
            <Suspense fallback={<span className="h-12" />}>
              <HeroActions />
            </Suspense>
          </div>
          <p style={stagger(3)} className={`lift mt-3 text-sm ${mutedText}`}>The demo opens with example miniatures, paints and a recipe.</p>
        </div>

        <figure>
          <div className="unveil relative overflow-hidden rounded-lg">
            <Image
              src={belakor}
              alt="A painted Be'lakor miniature with blue-grey skin, red and purple wings and a blue flame sword, on a lava base"
              priority
              sizes="(min-width: 1024px) 30rem, 100vw"
              className="aspect-[5/4] w-full object-cover"
            />
            <p style={stagger(12)} className="lift absolute bottom-3 left-3 rounded-md bg-bg/85 px-3 py-2 leading-none backdrop-blur">
              <span className="text-2xl font-bold text-success tabular-nums">{exampleFeedback.overallScore}</span>
              <span className={`text-sm ${mutedText}`}> / 10 from the AI coach</span>
            </p>
          </div>
          <figcaption style={stagger(10)} className={`lift mt-3 text-sm ${mutedText}`}>
            A painted Be&apos;lakor, scored by Brushwise.{" "}
            <a href="#feedback-heading" className={link}>
              Read the feedback
            </a>
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="feedback-heading" className="mx-auto w-full max-w-5xl scroll-mt-8 px-4 pb-16">
        <div className="grid items-start gap-10 md:grid-cols-[1fr_1.6fr]">
          <div className="md:sticky md:top-8">
            <h2 id="feedback-heading" className="text-2xl font-extrabold tracking-tight">
              The feedback on that photo
            </h2>
            <p className={`mt-3 leading-relaxed ${mutedText}`}>
              Every area gets a score, what works, and one thing to try next time. This is the real
              answer, cut short after three areas.
            </p>
          </div>
          <div className={`reveal ${card}`}>
            <FeedbackView feedback={feedbackPreview} />
          </div>
        </div>
      </section>

      <section aria-labelledby="recipes-heading" className="border-y border-line bg-surface">
        <div className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-16 md:grid-cols-[1fr_1.4fr] md:items-center">
          <div>
            <h2 id="recipes-heading" className="text-2xl font-extrabold tracking-tight">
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

      <section aria-labelledby="how-heading" className="mx-auto w-full max-w-5xl px-4 py-16">
        <h2 id="how-heading" className="text-2xl font-extrabold tracking-tight">
          How it works
        </h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="reveal border-t-2 border-ink pt-4">
              <h3 className="font-semibold">
                <span className="mr-2 tabular-nums text-accent-ink">{index + 1}.</span>
                {step.title}
              </h3>
              <p className={`mt-2 leading-relaxed ${mutedText}`}>{step.text}</p>
            </li>
          ))}
        </ol>

        <dl className="mt-16 grid gap-x-12 gap-y-6 sm:grid-cols-2">
          {more.map(([term, text]) => (
            <div key={term} className="reveal">
              <dt className="font-semibold">{term}</dt>
              <dd className={`mt-1 leading-relaxed ${mutedText}`}>{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <footer className="border-t border-line">
        <p className={`mx-auto w-full max-w-5xl px-4 py-6 text-sm ${mutedText}`}>
          Built by Alexander Jonasson with Next.js, PostgreSQL and the Claude API.{" "}
          <a href="https://github.com/alexanderjonasson/Brushwise" className={link}>
            Source code on GitHub
          </a>
        </p>
      </footer>
    </main>
  );
}
