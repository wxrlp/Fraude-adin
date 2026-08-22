"use client";

// Paging footer shared by the Scores board and the Hall of Fame. Renders
// nothing once everything is on screen, so callers can drop it in
// unconditionally.
export default function ShowMore({
  shown,
  total,
  step,
  noun,
  onMore,
  onAll,
}: {
  shown: number;
  total: number;
  step: number;
  noun: string;
  onMore: () => void;
  onAll: () => void;
}) {
  if (shown >= total) return null;
  return (
    <div className="flex flex-col items-center gap-3 pt-8">
      <p className="tabular text-body text-ashen">
        Showing {shown} of {total} {noun}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={onMore} className="btn-primary min-w-[150px]">
          Show {Math.min(step, total - shown)} more
        </button>
        <button
          onClick={onAll}
          className="inline-flex min-h-11 min-w-[150px] items-center justify-center rounded-lg border border-chalk px-4 text-[15px] font-medium text-carbon-ink transition-colors hover:bg-soft-stone"
        >
          Show all {total}
        </button>
      </div>
    </div>
  );
}
