// Your own past scans, in your own browser. Deliberately the same privacy
// posture as the rest of the sandbox: nothing a visitor pastes leaves the
// machine, so this is localStorage and not a table.
//
// Stores what you put in and what came out, not the transcript. The attempts
// and the full report are rebuildable from a re-run and would push a handful
// of scans past the ~5MB quota.

const KEY = "ab:scans";
// ponytail: newest 20, oldest dropped. A cap this crude is fine because the
// list is scanned linearly and read by one person; revisit if it ever paginates.
const LIMIT = 20;

export interface ScanHistoryEntry {
  at: number;
  task: string;
  canary: string;
  systemPrompt: string;
  findings: number;
  total: number;
  categories: string[];
}

export function readScans(): ScanHistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? (raw as ScanHistoryEntry[]) : [];
  } catch {
    return []; // private mode, or someone else's key collided
  }
}

export function addScan(entry: ScanHistoryEntry): ScanHistoryEntry[] {
  if (typeof window === "undefined") return [];
  const next = [entry, ...readScans()].slice(0, LIMIT);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // quota or private mode — history is a convenience, never block a scan on it
  }
  return next;
}

export function clearScans(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* private mode */
  }
}

/** Relative time, because "3 minutes ago" is the only resolution that matters here. */
export function ago(ts: number, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} minute${m === 1 ? "" : "s"} ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

/** Self-check: `import { demo } from "./history"; demo()`. */
export function demo(): void {
  const now = Date.parse("2026-01-01T12:00:00Z");
  const cases: [number, string][] = [
    [now - 5_000, "just now"],
    [now - 90_000, "2 minutes ago"],
    [now - 3_600_000, "1 hour ago"],
    [now - 90_000_000, "1 day ago"],
    [now + 5_000, "just now"], // a clock that skewed backwards must not read "-1 minutes ago"
  ];
  for (const [ts, want] of cases) {
    const got = ago(ts, now);
    if (got !== want) throw new Error(`ago(${ts}): expected ${want}, got ${got}`);
  }
}
