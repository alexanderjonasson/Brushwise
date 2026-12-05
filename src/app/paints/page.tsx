import type { Metadata } from "next";
import { Suspense } from "react";
import { PaintSearch } from "@/components/PaintSearch";
import { PaintSwatch } from "@/components/PaintSwatch";
import { ScanPaintsForm } from "@/components/ScanPaintsForm";
import { remainingAiToday } from "@/lib/ai-usage";
import { requireUser } from "@/lib/dal";
import { brands, getPaint, type Paint } from "@/lib/paints";
import { prisma } from "@/lib/prisma";
import { button, card, mutedText, stagger } from "@/lib/ui";
import { removePaint } from "./actions";

export const metadata: Metadata = { title: "My paints" };

async function PaintsContent() {
  const session = await requireUser();

  const [rows, aiLeft] = await Promise.all([
    prisma.userPaint.findMany({ where: { userId: session.user.id }, select: { paintId: true } }),
    remainingAiToday(session.user.id),
  ]);

  const ownedIds = rows.map((row) => row.paintId);
  const owned = ownedIds.map((id) => getPaint(id)).filter((paint): paint is Paint => Boolean(paint));

  return (
    <>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <PaintSearch ownedIds={ownedIds} />
        <ScanPaintsForm ownedIds={ownedIds} aiLeft={aiLeft} />
      </div>

      <h2 className="mt-10 text-xl font-semibold">
        Your paints <span className={`font-normal ${mutedText}`}>({owned.length})</span>
      </h2>

      {owned.length === 0 ?
        <div className={`${card} mt-4 text-center`}>
          <p className="font-medium">No paints yet</p>
          <p className={`mt-1 text-sm ${mutedText}`}>
            Add the paints you own, and painting recipes will use them first.
          </p>
        </div>
      : <div className="mt-4 space-y-6">
          {brands.map((brand) => {
            const ofBrand = owned
              .filter((paint) => paint.brand === brand)
              .sort((a, b) => a.name.localeCompare(b.name));
            if (ofBrand.length === 0) return null;

            return (
              <section key={brand}>
                <h3 className={`text-sm font-semibold ${mutedText}`}>
                  {brand} ({ofBrand.length})
                </h3>
                {/* A paint rack: the pots stand in rows, with the name on the label */}
                <ul className="mt-3 grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-6">
                  {ofBrand.map((paint, i) => (
                    <li key={paint.id} style={stagger(i)} className="lift flex flex-col items-center text-center">
                      <PaintSwatch paint={paint} size="lg" />
                      <p className="mt-2 text-sm leading-tight font-medium">{paint.name}</p>
                      <p className={`text-xs ${mutedText}`}>{paint.type}</p>
                      <form action={removePaint} className="mt-1">
                        <input type="hidden" name="paintId" value={paint.id} />
                        <button
                          type="submit"
                          aria-label={`Remove ${paint.brand} ${paint.name}`}
                          className={button("quiet", "xs")}>
                          Remove
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      }
    </>
  );
}

export default function PaintsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl 2xl:max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight">My paints</h1>
      <p className={`mt-2 ${mutedText}`}>
        The paints you own. Recipes use them first and tell you what&apos;s missing.
      </p>
      <Suspense fallback={<p className={`mt-6 ${mutedText}`}>Loading your paints...</p>}>
        <PaintsContent />
      </Suspense>
    </main>
  );
}
