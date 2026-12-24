"use server";

import { del, put } from "@vercel/blob";
import { refresh } from "next/cache";
import { scanBox } from "@/lib/ai";
import { LIMIT_REACHED, reserveAiRequest } from "@/lib/ai-usage";
import { parseBacklogItem, type BacklogValues } from "@/lib/backlog";
import { requireUser } from "@/lib/dal";
import { checkPhoto, photoPathname } from "@/lib/photos";
import { prisma } from "@/lib/prisma";

export type BoxScanState =
  | { status: "error"; error: string }
  | {
      status: "ok";
      isBox: boolean;
      values: BacklogValues;
      quantityPrinted: boolean;
      photoUrl: string;
      photoPath: string;
      model: string;
      scannedAt: number;
    }
  | null;

// Uploads a photo of a box and lets AI read it. The result only pre-fills the
// form: nothing is added to the backlog until the user checks it and saves.
export async function scanBoxPhoto(_prev: BoxScanState, formData: FormData): Promise<BoxScanState> {
  const session = await requireUser();
  const file = formData.get("photo");
  if (!(file instanceof File)) return { status: "error", error: "Choose a photo of the box" };

  const buffer = await file.arrayBuffer();
  const check = checkPhoto({ size: file.size, bytes: new Uint8Array(buffer) });
  if (!check.success) return { status: "error", error: check.error };

  if (!(await reserveAiRequest(session.user.id, "box-scan"))) {
    return { status: "error", error: LIMIT_REACHED };
  }

  // Stored under the user's id, so saving can check the photo is theirs
  const blob = await put(photoPathname(`backlog-${session.user.id}`, check.type), buffer, {
    access: "public",
    addRandomSuffix: true,
    contentType: check.type,
  });

  const result = await scanBox(blob.url);
  if (result.status === "error") {
    await del(blob.url).catch(() => {});
    return result;
  }

  return {
    status: "ok",
    isBox: result.data.isBox,
    values: {
      name: result.data.name,
      faction: result.data.faction,
      quantity: String(result.data.quantity),
    },
    quantityPrinted: result.data.quantityPrinted,
    photoUrl: blob.url,
    photoPath: blob.pathname,
    model: result.model,
    scannedAt: Date.now(),
  };
}

export type BacklogFormState =
  | { status: "error"; error: string; values: BacklogValues }
  | { status: "success"; savedAt: number }
  | null;

export async function addBacklogItem(_prev: BacklogFormState, formData: FormData): Promise<BacklogFormState> {
  const session = await requireUser();

  const values: BacklogValues = {
    name: String(formData.get("name") ?? ""),
    faction: String(formData.get("faction") ?? ""),
    quantity: String(formData.get("quantity") ?? ""),
  };
  const parsed = parseBacklogItem(values);
  if (!parsed.success) return { status: "error", error: parsed.error, values };

  // A photo from a scan is only accepted if it was stored under this user
  const photoUrl = String(formData.get("photoUrl") ?? "");
  const photoPath = String(formData.get("photoPath") ?? "");
  const photoIsTheirs =
    photoPath.startsWith(`miniatures/backlog-${session.user.id}/`) &&
    /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\//.test(photoUrl) &&
    photoUrl.endsWith(`/${photoPath}`);

  await prisma.backlogItem.create({
    data: {
      ...parsed.data,
      photoUrl: photoIsTheirs ? photoUrl : null,
      photoPath: photoIsTheirs ? photoPath : null,
      userId: session.user.id,
    },
  });

  refresh();
  return { status: "success", savedAt: Date.now() };
}

// Takes one model out of the box and puts it in the collection as in progress
export async function startPainting(formData: FormData) {
  const session = await requireUser();
  const id = String(formData.get("id") ?? "");

  const item = await prisma.backlogItem.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!item) return;

  // All changes or none
  const boxIsEmpty = await prisma.$transaction(async (tx) => {
    // The database does the subtraction, on the number it has right now. The
    // one read above may be old if another tab started a model just before.
    const taken = await tx.backlogItem.updateMany({
      where: { id: item.id, quantity: { gt: 0 } },
      data: { quantity: { decrement: 1 } },
    });
    if (taken.count === 0) return false;

    await tx.miniature.create({
      data: {
        name: item.name,
        faction: item.faction,
        status: "IN_PROGRESS",
        userId: session.user.id,
      },
    });
    const removed = await tx.backlogItem.deleteMany({ where: { id: item.id, quantity: 0 } });
    return removed.count === 1;
  });

  if (boxIsEmpty) await deleteBoxPhoto(item.photoUrl);
  refresh();
}

export async function deleteBacklogItem(formData: FormData) {
  const session = await requireUser();
  const id = String(formData.get("id") ?? "");

  const item = await prisma.backlogItem.findFirst({
    where: { id, userId: session.user.id },
    select: { id: true, photoUrl: true },
  });
  if (!item) return;

  // deleteMany: another tab may have removed it already, which is fine
  await prisma.backlogItem.deleteMany({ where: { id: item.id } });
  await deleteBoxPhoto(item.photoUrl);
  refresh();
}

// Call after the box is gone. The same scan can have been saved as two boxes,
// from two tabs, and then the photo stays until the last one is removed.
async function deleteBoxPhoto(photoUrl: string | null) {
  if (!photoUrl) return;
  if (await prisma.backlogItem.findFirst({ where: { photoUrl }, select: { id: true } })) return;
  await del(photoUrl).catch(() => {});
}
