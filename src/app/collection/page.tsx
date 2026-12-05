import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AddMiniatureForm } from "@/components/AddMiniatureForm";
import { StatusBadge } from "@/components/StatusBadge";
import { remainingAiToday } from "@/lib/ai-usage";
import { requireUser } from "@/lib/dal";
import { isDemoEmail } from "@/lib/demo";
import { countByStatus, paintStatuses } from "@/lib/miniatures";
import { prisma } from "@/lib/prisma";
import { buttonPrimary, focusRing, mutedText, stagger } from "@/lib/ui";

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
      // The newest photo is the miniature's picture in the gallery
      photos: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { url: true },
      },
      _count: { select: { photos: true } },
    },
  });

  const counts = countByStatus(miniatures);

  return (
    <>
      {miniatures.length > 0 && (
        <section aria-label="Progress" className="mt-6 max-w-xl">
          {/* Done first, then in progress, so the bar fills up from the left */}
          <div
            aria-hidden="true"
            className="bar-fill flex h-1.5 overflow-hidden rounded-full bg-line"
          >
            <span
              className="bg-success"
              style={{ width: `${(counts.DONE / miniatures.length) * 100}%` }}
            />
            <span
              className="bg-accent"
              style={{
                width: `${(counts.IN_PROGRESS / miniatures.length) * 100}%`,
              }}
            />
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

      {isDemoEmail(session.user.email) && <TryTheCoach miniatures={miniatures} userId={session.user.id} />}

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="miniatures-heading">
          <h2 id="miniatures-heading" className="sr-only">
            Miniatures
          </h2>
          {miniatures.length === 0 ? (
            <div className="rounded-xl bg-surface px-6 py-12 text-center">
              <p className="font-medium">No miniatures yet</p>
              <p className={`mt-1 text-sm ${mutedText}`}>
                Add your first one. The ones still on the sprue count too.
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
              {miniatures.map((miniature, i) => {
                const photo = miniature.photos[0];
                return (
                  <li key={miniature.id} style={stagger(i)} className="lift group relative">
                    <div
                      className="relative aspect-[4/5] overflow-hidden rounded-lg bg-surface"
                    >
                      {photo ? (
                        <Image
                          src={photo.url}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 240px, (min-width: 640px) 33vw, 50vw"
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div
                          className={`flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-sm transition-colors group-hover:text-ink ${mutedText}`}
                        >
                          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
                            <circle cx="12" cy="12.5" r="3.25" />
                          </svg>
                          Add a photo
                        </div>
                      )}
                    </div>
                    <h3 className="mt-3 leading-snug font-semibold">
                      {/* The link covers the whole tile, so the photo is clickable too */}
                      <Link
                        href={`/collection/${miniature.id}`}
                        className={`rounded-sm after:absolute after:inset-0 after:rounded-md group-hover:underline ${focusRing}`}
                      >
                        {miniature.name}
                      </Link>
                    </h3>
                    {miniature.faction && (
                      <p className={`text-sm ${mutedText}`}>
                        {miniature.faction}
                      </p>
                    )}
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-3">
                      <StatusBadge status={miniature.status} />
                      {miniature._count.photos > 1 && (
                        <span className={`text-sm ${mutedText}`}>
                          {miniature._count.photos} photos
                        </span>
                      )}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <AddMiniatureForm />
      </div>
    </>
  );
}

// Visitors on the demo would otherwise only see the finished example, so
// they are pointed straight at a miniature that still needs a photo
async function TryTheCoach({
  miniatures,
  userId,
}: {
  miniatures: { id: string; name: string; photos: unknown[] }[];
  userId: string;
}) {
  const target = miniatures.find((miniature) => miniature.photos.length === 0);
  if (!target) return null;
  const remaining = await remainingAiToday(userId);

  return (
    <section
      aria-labelledby="try-coach-heading"
      className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-xl border border-accent/40 bg-accent-soft px-6 py-5">
      <div className="max-w-[60ch]">
        <h2 id="try-coach-heading" className="text-lg font-bold">
          Try the AI coach on your own painting
        </h2>
        <p className={`mt-1 text-sm ${mutedText}`}>
          Upload a photo of any painted miniature to {target.name}. Claude scores the blending, shading, highlights,
          details and basing, and suggests one thing to try next.{" "}
          {remaining > 0 ?
            `You have ${remaining} ${remaining === 1 ? "request" : "requests"} left today.`
          : "Today's requests are used up, so try again tomorrow."}
        </p>
      </div>
      <Link href={`/collection/${target.id}`} className={buttonPrimary}>
        Upload a photo
      </Link>
    </section>
  );
}

export default function CollectionPage() {
  return (
    <main className="mx-auto w-full max-w-6xl 2xl:max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
        My collection
      </h1>
      <p className={`mt-2 ${mutedText}`}>
        Everything on your painting desk, from unpainted to done.
      </p>
      <Suspense
        fallback={
          <p className={`mt-6 ${mutedText}`}>Loading your collection...</p>
        }
      >
        <CollectionContent />
      </Suspense>
    </main>
  );
}
