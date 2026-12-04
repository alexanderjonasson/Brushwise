import type { Paint } from "@/lib/paints";

const sizes = { sm: "size-4", md: "size-7", lg: "size-14" };

// A round colour sample, like the lid of a paint pot. The colour is
// approximate, so it is decorative: the paint's name is always shown next to it.
export function PaintSwatch({ paint, size = "md" }: { paint: Paint; size?: keyof typeof sizes }) {
  return (
    <span
      aria-hidden="true"
      className={`${sizes[size]} inline-block shrink-0 rounded-full border border-ink/15 ${
        // Metallics get a sheen
        paint.type === "metallic" ? "bg-gradient-to-br from-white/60 to-transparent" : ""
      }`}
      style={{ backgroundColor: paint.hex }}
    />
  );
}
