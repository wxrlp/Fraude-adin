"use client";

import { Refresh } from "@/components/Icon";

// Both board pages had their own copy of this, and they had drifted: different
// paddings, different backgrounds, and the note tucked under a right-aligned
// column that stranded itself mid-row on a phone. One component, one position.
export default function RefreshAction({
  onRefresh,
  refreshing,
}: {
  onRefresh: () => void;
  refreshing: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-1">
      <button
        onClick={onRefresh}
        disabled={refreshing}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-chalk bg-paper-white px-4 text-[15px] font-medium text-carbon-ink transition-colors hover:bg-soft-stone disabled:opacity-50"
      >
        <Refresh className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
        {refreshing ? "Refreshing" : "Refresh"}
      </button>
      <span className="text-caption text-ashen">Auto-refreshes every 10s</span>
    </div>
  );
}
