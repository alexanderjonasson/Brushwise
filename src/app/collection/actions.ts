"use server";

import { del } from "@vercel/blob";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/dal";
import { blobFiles } from "@/lib/photos";
import { prisma } from "@/lib/prisma";
import { isPaintStatus, parseMiniature, type MiniatureValues } from "@/lib/miniatures";

export type MiniatureFormState =
  | { status: "error"; error: string; values: MiniatureValues }
  | { status: "success"; addedName: string; submittedAt: number }
  | null;

export async function createMiniature(
  _prevState: MiniatureFormState,
  formData: FormData,
): Promise<MiniatureFormState> {
  const session = await requireUser();

  const values: MiniatureValues = {
    name: String(formData.get("name") ?? ""),
    faction: String(formData.get("faction") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  };

  const parsed = parseMiniature(values);
  if (!parsed.success) {
    return { status: "error", error: parsed.error, values };
  }

  // The owner always comes from the session, never from the form
  await prisma.miniature.create({
    data: { ...parsed.data, userId: session.user.id },
  });

  refresh();
  return { status: "success", addedName: parsed.data.name, submittedAt: Date.now() };
}

export async function updateMiniatureStatus(formData: FormData) {
  const session = await requireUser();

  const id = String(formData.get("id") ?? "");
  const status = formData.get("status");

  if (!id || !isPaintStatus(status)) {
    return;
  }

  // updateMany with userId in the filter: if the id belongs to someone else,
  // nothing matches and nothing changes. update() would only check the id.
  await prisma.miniature.updateMany({
    where: { id, userId: session.user.id },
    data: { status },
  });

  refresh();
}

export async function deleteMiniature(formData: FormData) {
  const session = await requireUser();

  const id = String(formData.get("id") ?? "");
  if (!id) {
    return;
  }

  // The photo rows are deleted with the miniature (onDelete: Cascade),
  // but the files in Blob are not, so their addresses are read first.
  const photos = await prisma.photo.findMany({
    where: { miniature: { id, userId: session.user.id } },
    select: { url: true },
  });

  await prisma.miniature.deleteMany({
    where: { id, userId: session.user.id },
  });

  const files = blobFiles(photos.map((photo) => photo.url));
  if (files.length > 0) {
    // The miniature is already gone, so a failure here only leaves unused files
    await del(files).catch((error) => {
      console.error("Could not delete photo files from Blob", error);
    });
  }

  // Deleting is done from the miniature's own page, which no longer exists
  redirect("/collection");
}
