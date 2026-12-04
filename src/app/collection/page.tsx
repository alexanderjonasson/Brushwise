import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AddMiniatureForm } from "@/components/AddMiniatureForm";
import { StatusBadge } from "@/components/StatusBadge";
import { StatusSelect } from "@/components/StatusSelect";
import { requireUser } from "@/lib/dal";
import { countByStatus, paintStatuses } from "@/lib/miniatures";
import { prisma } from "@/lib/prisma";
import { button, card, link, mutedText } from "@/lib/ui";
import { deleteMiniature } from "./actions";

export const metadata: Metadata = { title: "My collection" };

async function CollectionContent() {
  const session = await requireUser();

  const miniatures = await prisma.miniature.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      faction: true,
      status: true,
      notes: true,
      _count: { select: { photos: true } },
    },
  });

  const counts = countByStatus(miniatures);

  return (
    <>
      {miniatures.length > 0 && (
        <section aria-label="Progress" className="mt-6">
          {/* Done first, then in progress, so the bar fills up from the left */}
          <div aria-hidden="true" className="flex h-2 overflow-hidden rounded-full bg-line">
            <span className="bg-success" style={{ width: `${(counts.DONE / miniatures.length) * 100}%` }} />
            <span className="bg-accent" style={{ width: `${(counts.IN_PROGRESS / miniatures.length) * 100}%` }} />
          </div>
          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
            {paintStatuses.map((status) => (
              <div key={status} className="flex items-center gap-2">
                <dt>
                  <StatusBadge status={status} />
                </dt>
                <dd className="font-semibold tabular-nums">{counts[status]}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="mt-8">
        <AddMiniatureForm />
      </div>

      <h2 className="mt-10 text-xl font-semibold">
        Miniatures <span className={`font-normal ${mutedText}`}>({miniatures.length})</span>
      </h2>

      {miniatures.length === 0 ?
        <div className={`${card} mt-4 text-center`}>
          <p className="font-medium">No miniatures yet</p>
          <p className={`mt-1 text-sm ${mutedText}`}>
            Add your first one above. The ones still on the sprue count too.
          </p>
        </div>
      : <ul className="mt-4 space-y-3">
          {miniatures.map((miniature) => (
            <li key={miniature.id} className={`${card} p-4`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">
                      <Link href={`/collection/${miniature.id}`} className={link}>
                        {miniature.name}
                      </Link>
                    </h3>
                    <StatusBadge status={miniature.status} />
                  </div>
                  <p className={`text-sm ${mutedText}`}>
                    {[
                      miniature.faction,
                      `${miniature._count.photos} ${miniature._count.photos === 1 ? "photo" : "photos"}`,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  {miniature.notes && (
                    <p className="mt-2 text-sm whitespace-pre-line">{miniature.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <StatusSelect
                    id={miniature.id}
                    name={miniature.name}
                    status={miniature.status}
                  />
                  <form action={deleteMiniature}>
                    <input type="hidden" name="id" value={miniature.id} />
                    <button
                      type="submit"
                      aria-label={`Delete ${miniature.name}`}
                      className={button("danger", "sm")}>
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      }
    </>
  );
}

export default function CollectionPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight">My collection</h1>
      <p className={`mt-2 ${mutedText}`}>Everything on your painting desk, from unpainted to done.</p>
      <Suspense fallback={<p className={`mt-6 ${mutedText}`}>Loading your collection...</p>}>
        <CollectionContent />
      </Suspense>
    </main>
  );
}
