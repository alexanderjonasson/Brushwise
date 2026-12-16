import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConfirmButton } from "@/components/ConfirmButton";
import { FeedbackView } from "@/components/FeedbackView";
import { RequestFeedbackButton } from "@/components/RequestFeedbackButton";
import { StatusSelect } from "@/components/StatusSelect";
import { UploadPhotoForm } from "@/components/UploadPhotoForm";
import { requireUser } from "@/lib/dal";
import { remainingAiToday } from "@/lib/ai-usage";
import { DAILY_AI_LIMIT } from "@/lib/limits";
import { prisma } from "@/lib/prisma";
import { button, buttonSecondary, card, link, mutedText, stagger } from "@/lib/ui";
import { deleteMiniature } from "../actions";
import { deletePhoto } from "./actions";

export const metadata: Metadata = { title: "Miniature" };

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

async function MiniatureContent({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, session] = await Promise.all([params, requireUser()]);

  // Someone else's miniature gives the same 404 as one that doesn't exist,
  // so the page doesn't reveal which ids are in use.
  const miniature = await prisma.miniature.findFirst({
    where: { id, userId: session.user.id },
    select: {
      id: true,
      name: true,
      faction: true,
      status: true,
      notes: true,
      photos: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          url: true,
          createdAt: true,
          feedback: {
            select: { overallScore: true, summary: true, areas: true, nextSteps: true, model: true },
          },
        },
      },
    },
  });

  if (!miniature) {
    notFound();
  }

  const remaining = await remainingAiToday(session.user.id);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{miniature.name}</h1>
          {miniature.faction && <p className={`mt-1 ${mutedText}`}>{miniature.faction}</p>}
        </div>
        <div className="flex items-center gap-2">
          <StatusSelect id={miniature.id} name={miniature.name} status={miniature.status} />
          <form action={deleteMiniature}>
            <input type="hidden" name="id" value={miniature.id} />
            <ConfirmButton
              question={`Delete ${miniature.name} with all its photos and feedback? This can't be undone.`}
              aria-label={`Delete ${miniature.name}`}
              className={button("danger", "md")}>
              Delete
            </ConfirmButton>
          </form>
        </div>
      </div>
      {miniature.notes && <p className="mt-4 whitespace-pre-line">{miniature.notes}</p>}

      <Link
        href={`/recipes?miniature=${miniature.id}`}
        className={`${buttonSecondary} mt-4`}>
        Get a painting recipe for this miniature
      </Link>

      <div className="mt-12 flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
        <h2 className="text-xl font-bold">
          Photos <span className={`font-normal ${mutedText}`}>({miniature.photos.length})</span>
        </h2>
        <p className={`text-sm ${mutedText}`}>
          AI requests left today: {remaining} of {DAILY_AI_LIMIT}
        </p>
      </div>

      {miniature.photos.length === 0 ?
        <p className={`mt-6 ${mutedText}`}>
          No photos yet. Upload one to track your progress and get AI feedback on your painting.
        </p>
      : <ul className="divide-y divide-line">
          {miniature.photos.map((photo, index) => (
            <li
              key={photo.id}
              style={stagger(index)}
              className="lift grid gap-8 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-12">
              {/* The photo stays in view while you read the feedback beside it */}
              <div className="md:sticky md:top-8 md:self-start">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-surface">
                  <Image
                    src={photo.url}
                    alt={`Photo ${miniature.photos.length - index} of ${miniature.name}`}
                    fill
                    sizes="(min-width: 1024px) 440px, (min-width: 768px) 45vw, 100vw"
                    className="object-contain"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className={`text-sm ${mutedText}`}>{dateFormat.format(photo.createdAt)}</p>
                  <form action={deletePhoto}>
                    <input type="hidden" name="id" value={photo.id} />
                    <ConfirmButton
                      question="Delete this photo and its feedback? This can't be undone."
                      className={button("quiet", "sm")}>
                      Delete photo
                    </ConfirmButton>
                  </form>
                </div>
              </div>

              {photo.feedback ?
                <FeedbackView feedback={photo.feedback} />
              : <div className={`${card} flex flex-col justify-center gap-3 self-start`}>
                  <p className={mutedText}>
                    Let AI look at this photo and score your basecoat, shading, highlights
                    and more, with a tip for each.
                  </p>
                  {remaining > 0 ?
                    <RequestFeedbackButton photoId={photo.id} />
                  : <p className={`text-sm ${mutedText}`}>
                      You&apos;ve used all your AI feedback for today.
                    </p>
                  }
                </div>
              }
            </li>
          ))}
        </ul>
      }

      <div className="mt-10 max-w-xl">
        <UploadPhotoForm miniatureId={miniature.id} />
      </div>
    </>
  );
}

export default function MiniaturePage({ params }: PageProps<"/collection/[id]">) {
  return (
    <main className="mx-auto w-full max-w-6xl 2xl:max-w-7xl px-4 py-12">
      <Link href="/collection" className={`${link} text-sm`}>
        ← Back to collection
      </Link>
      <div className="mt-4">
        <Suspense fallback={<p className={mutedText}>Loading...</p>}>
          <MiniatureContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}
