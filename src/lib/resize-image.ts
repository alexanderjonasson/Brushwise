// Runs in the browser. Phone photos are often 5–10 MB, more than a request may
// carry and far more than needed to judge a paint job. Shrinking them first
// makes uploads fast and keeps them under the server's 4 MB limit. The new copy
// also leaves out what the phone wrote in the file, such as where it was taken,
// so the original is never sent, not even when it is the smaller one.

const MAX_SIDE = 2000; // pixels on the longest side
const QUALITY = 0.85;

export async function resizeImage(file: File): Promise<File> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    // The browser can't read it (for example HEIC on some systems)
    return unreadable(file);
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return unreadable(file);
  // JPEG has no transparency: see-through parts would turn black
  context.fillStyle = "white";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  // JPEG, since Safari can't write WebP
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", QUALITY),
  );

  if (!blob) return unreadable(file);
  const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
  return new File([blob], name, { type: "image/jpeg" });
}

// Stands in for the original, so the server answers that it isn't a photo
function unreadable(file: File) {
  return new File(["unreadable"], file.name);
}
