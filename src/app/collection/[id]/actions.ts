"use server";

import { del, put } from "@vercel/blob";
import { refresh } from "next/cache";
import { getPaintingFeedback } from "@/lib/ai";
import { requireUser } from "@/lib/dal";
import { LIMIT_REACHED, reserveAiRequest } from "@/lib/ai-usage";
import { blobFiles, checkPhoto, photoPathname } from "@/lib/photos";
import { prisma } from "@/lib/prisma";

export type PhotoFormState = { status: "error"; error: string } | { status: "success" } | null;

export async function uploadPhoto(
  _prevState: PhotoFormState,
  formData: FormData,
): Promise<PhotoFormState> {
  const session = await requireUser();

  const miniatureId = String(formData.get("miniatureId") ?? "");
  const file = formData.get("photo");

  const miniature = await prisma.miniature.findFirst({
    where: { id: miniatureId, userId: session.user.id },
    select: { id: true },
  });
  if (!miniature) {
    return { status: "error", error: "That miniature doesn't exist" };
  }

  if (!(file instanceof File)) {
    return { status: "error", error: "Choose a photo to upload" };
  }

  // What the file really is, from its first bytes
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const check = checkPhoto({ size: file.size, bytes });
  if (!check.success) {
    return { status: "error", error: check.error };
  }

  // The detected content type, not the one the browser claimed
  const blob = await put(photoPathname(miniature.id, check.type), buffer, {
    access: "public",
    addRandomSuffix: true,
    contentType: check.type,
  });

  // If saving the row fails, remove the file so it isn't orphaned
  try {
    await prisma.photo.create({
      data: {
        url: blob.url,
        pathname: blob.pathname,
        contentType: check.type,
        size: bytes.byteLength,
        miniatureId: miniature.id,
      },
    });
  } catch (error) {
    await del(blob.url).catch(() => {});
    throw error;
  }

  refresh();
  return { status: "success" };
}

export async function deletePhoto(formData: FormData) {
  const session = await requireUser();
  const id = String(formData.get("id") ?? "");

  // Only find the photo if its miniature belongs to the signed-in user
  const photo = await prisma.photo.findFirst({
    where: { id, miniature: { userId: session.user.id } },
    select: { id: true, url: true },
  });
  if (!photo) {
    return;
  }

  // The file first: if that fails, the row is still there and the user can try again
  const [file] = blobFiles([photo.url]);
  if (file) await del(file);
  await prisma.photo.delete({ where: { id: photo.id } });

  refresh();
}

export type FeedbackFormState = { status: "error"; error: string } | null;

export async function requestFeedback(
  _prevState: FeedbackFormState,
  formData: FormData,
): Promise<FeedbackFormState> {
  const session = await requireUser();
  const photoId = String(formData.get("photoId") ?? "");

  // The photo must belong to one of the signed-in user's miniatures
  const photo = await prisma.photo.findFirst({
    where: { id: photoId, miniature: { userId: session.user.id } },
    select: { id: true, url: true, feedback: { select: { id: true } } },
  });
  if (!photo) {
    return { status: "error", error: "That photo doesn't exist" };
  }
  if (photo.feedback) {
    return { status: "error", error: "This photo already has feedback" };
  }

  // Marks the photo as being looked at, in one step, so only one of two tabs
  // gets to call the AI. An old mark is from a request that was cut off.
  const claimed = await prisma.photo.updateMany({
    where: {
      id: photo.id,
      feedback: { is: null },
      OR: [{ feedbackStartedAt: null }, { feedbackStartedAt: { lt: new Date(Date.now() - 10 * 60_000) } }],
    },
    data: { feedbackStartedAt: new Date() },
  });
  if (claimed.count === 0) {
    return { status: "error", error: "Feedback on this photo is already on its way. Reload the page in a minute." };
  }

  try {
    if (!(await reserveAiRequest(session.user.id, "feedback"))) {
      return { status: "error", error: LIMIT_REACHED };
    }

    const result = await getPaintingFeedback(photo.url);
    if (result.status === "error") {
      return { status: "error", error: result.error };
    }

    const feedback = result.data;
    await prisma.feedback.create({
      data: {
        overallScore: feedback.overallScore,
        summary: feedback.summary,
        areas: feedback.areas,
        nextSteps: feedback.nextSteps,
        model: result.model,
        photoId: photo.id,
        userId: session.user.id,
      },
    });
  } finally {
    // updateMany: the photo may have been deleted in the meantime
    await prisma.photo.updateMany({ where: { id: photo.id }, data: { feedbackStartedAt: null } });
  }

  refresh();
  return null;
}
