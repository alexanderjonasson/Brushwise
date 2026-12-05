import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PaintSwatch } from "@/components/PaintSwatch";
import { RecipeForm } from "@/components/RecipeForm";
import { remainingAiToday } from "@/lib/ai-usage";
import { requireUser } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { recipePalette } from "@/lib/recipes";
import { card, focusRing, mutedText, stagger } from "@/lib/ui";

export const metadata: Metadata = { title: "Recipes" };

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

async function RecipesContent({ searchParams }: { searchParams: PageProps<"/recipes">["searchParams"] }) {
  const [session, params] = await Promise.all([requireUser(), searchParams]);
  const miniatureId = typeof params.miniature === "string" ? params.miniature : undefined;

  const [recipes, ownedCount, aiLeft, miniature] = await Promise.all([
    prisma.recipe.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, subject: true, createdAt: true, steps: true },
    }),
    prisma.userPaint.count({ where: { userId: session.user.id } }),
    remainingAiToday(session.user.id),
    // Coming from a miniature's page: only accept the user's own miniature
    miniatureId ?
      prisma.miniature.findFirst({
        where: { id: miniatureId, userId: session.user.id },
        select: { id: true, name: true },
      })
    : null,
  ]);

  return (
    <>
      <div className="mt-8">
        <RecipeForm aiLeft={aiLeft} ownedCount={ownedCount} miniature={miniature ?? undefined} />
      </div>

      <h2 className="mt-10 text-xl font-semibold">
        Your recipes <span className={`font-normal ${mutedText}`}>({recipes.length})</span>
      </h2>

      {recipes.length === 0 ?
        <div className={`${card} mt-4 text-center`}>
          <p className="font-medium">No recipes yet</p>
          <p className={`mt-1 text-sm ${mutedText}`}>
            Name a miniature above and get a step-by-step scheme.
          </p>
        </div>
      : <ul className="mt-4 divide-y divide-line border-y border-line">
          {recipes.map((recipe, i) => (
            <li key={recipe.id} style={stagger(i)} className="lift group relative flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
              <div>
                <h3 className="font-semibold group-hover:text-accent-ink">
                  {/* The link covers the whole row */}
                  <Link href={`/recipes/${recipe.id}`} className={`rounded-sm after:absolute after:inset-0 ${focusRing}`}>
                    {recipe.title}
                  </Link>
                </h3>
                <p className={`text-sm ${mutedText}`}>
                  {recipe.subject}, {dateFormat.format(recipe.createdAt)}
                </p>
              </div>
              {/* The paints in the order they are used, overlapping like pots on a shelf */}
              <span className="flex -space-x-1.5">
                {recipePalette(recipe.steps).map((paint) => (
                  <PaintSwatch key={paint.id} paint={paint} />
                ))}
              </span>
            </li>
          ))}
        </ul>
      }
    </>
  );
}

export default function RecipesPage({ searchParams }: PageProps<"/recipes">) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight">Painting recipes</h1>
      <p className={`mt-2 ${mutedText}`}>
        Step-by-step schemes built from the paints you own, with what you&apos;re missing and what
        you can mix instead.
      </p>
      <Suspense fallback={<p className={`mt-6 ${mutedText}`}>Loading...</p>}>
        <RecipesContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
