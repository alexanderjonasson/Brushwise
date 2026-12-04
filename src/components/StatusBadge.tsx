import { statusLabels, type PaintStatus } from "@/lib/miniatures";

// A dot that fills up as the miniature gets painted: empty, half, full
const dots: Record<PaintStatus, string> = {
  UNPAINTED: "border-muted",
  IN_PROGRESS: "border-accent bg-[linear-gradient(90deg,var(--accent)_50%,transparent_50%)]",
  DONE: "border-success bg-success",
};

export function StatusBadge({ status }: { status: PaintStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted">
      <span aria-hidden="true" className={`size-2.5 rounded-full border-[1.5px] ${dots[status]}`} />
      {statusLabels[status]}
    </span>
  );
}
