import { del, list } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { DEMO_EMAIL_DOMAIN, demoExpiryCutoff } from "@/lib/demo";
import { blobFiles, scanPhotoPrefix, unusedScanPhotos } from "@/lib/photos";

// Called once a day by Vercel Cron (see vercel.json). Vercel sends
// CRON_SECRET as a bearer token, so nobody else can trigger it.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const expired = await prisma.user.findMany({
    where: {
      email: { endsWith: `@${DEMO_EMAIL_DOMAIN}` },
      createdAt: { lt: demoExpiryCutoff(new Date()) },
    },
    select: {
      id: true,
      miniatures: { select: { photos: { select: { url: true } } } },
      backlog: { select: { photoUrl: true } },
    },
  });

  const files = blobFiles(
    expired.flatMap((user) => [
      ...user.miniatures.flatMap((miniature) => miniature.photos.map((photo) => photo.url)),
      ...user.backlog.flatMap((item) => (item.photoUrl ? [item.photoUrl] : [])),
    ]),
  );

  // Files first: if this fails the users are still there and the next run
  // tries again, instead of leaving files nobody can find
  if (files.length > 0) await del(files);
  const { count } = await prisma.user.deleteMany({
    where: { id: { in: expired.map((user) => user.id) } },
  });

  const unusedScans = await deleteUnusedScanPhotos();

  return Response.json({ deletedUsers: count, deletedFiles: files.length, unusedScans });
}

// Box scans the user never saved, from any account
async function deleteUnusedScanPhotos(): Promise<number> {
  const scans: { url: string; uploadedAt: Date }[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: scanPhotoPrefix, cursor });
    scans.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  const used = await prisma.backlogItem.findMany({
    where: { photoUrl: { in: scans.map((scan) => scan.url) } },
    select: { photoUrl: true },
  });
  const unused = unusedScanPhotos(
    scans,
    used.flatMap((item) => (item.photoUrl ? [item.photoUrl] : [])),
    new Date(),
  );
  if (unused.length > 0) await del(unused);
  return unused.length;
}
