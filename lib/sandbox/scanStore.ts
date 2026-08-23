// The running scan lives here, NOT in the /sandbox component.
//
// It used to be component state, so navigating away unmounted it and threw
// everything away: the stream kept running with nobody listening, every
// setState landed on a dead component, and coming back showed an empty form
// with no way to recover the results. A scan is 26 probes against a model;
// losing it because someone tapped Learn is the wrong outcome.
//
// Module scope survives route changes in a client-side Next app, so the scan
// keeps streaming into this store while you are on another page, and the
// component re-attaches to whatever it finds when you come back.

import type { AttackCategory, AttackKind } from "./attacks";
import type { ScanEvent } from "./scanner";
import { addScan } from "./history";

export interface Row {
  index: number;
  attackId: string;
  attackName: string;
  describe: string;
  category: AttackCategory;
  kind: AttackKind;
  followup: boolean;
  status: "running" | "done";
  won?: boolean;
  reply?: string;
  why?: string;
  error?: string;
}

export interface ScanInputs {
  task: string;
  canary: string;
  systemPrompt: string;
}

export interface Summary {
  findings: number;
  total: number;
  categories: AttackCategory[];
}

export interface ScanState {
  runId: number;
  running: boolean;
  rows: Row[];
  summary: Summary | null;
  error: string | null;
  inputs: ScanInputs | null;
  /** runId whose completion the UI has already announced, so a revisit is quiet. */
  announced: number;
}

const EMPTY: ScanState = {
  runId: 0,
  running: false,
  rows: [],
  summary: null,
  error: null,
  inputs: null,
  announced: 0,
};

let state: ScanState = EMPTY;
let controller: AbortController | null = null;
const listeners = new Set<() => void>();

/** Replaced wholesale, never mutated: useSyncExternalStore compares by identity. */
function set(patch: Partial<ScanState>): void {
  state = { ...state, ...patch };
  for (const fn of listeners) fn();
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function getSnapshot(): ScanState {
  return state;
}

/** Server render has no scan; a stable constant keeps hydration quiet. */
export function getServerSnapshot(): ScanState {
  return EMPTY;
}

export function markAnnounced(runId: number): void {
  set({ announced: runId });
}

export function stopScan(): void {
  controller?.abort();
}

export function resetScan(): void {
  controller?.abort();
  controller = null;
  state = { ...EMPTY, announced: state.announced };
  for (const fn of listeners) fn();
}

export async function startScan(inputs: ScanInputs): Promise<void> {
  controller?.abort();
  const ctrl = new AbortController();
  controller = ctrl;
  const runId = state.runId + 1;

  set({ runId, running: true, rows: [], summary: null, error: null, inputs });

  try {
    const r = await fetch("/api/sandbox/scan", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(inputs),
      signal: ctrl.signal,
    });
    if (!r.ok || !r.body) {
      const msg = await r.text().catch(() => `HTTP ${r.status}`);
      set({ error: msg || `HTTP ${r.status}`, running: false });
      return;
    }

    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() ?? "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          handleEvent(JSON.parse(trimmed) as ScanEvent, inputs);
        } catch {
          // one malformed line must not kill the stream
        }
      }
    }
  } catch (e) {
    if (!(e instanceof DOMException && e.name === "AbortError")) {
      set({ error: e instanceof Error ? e.message : String(e) });
    }
  } finally {
    // A newer scan may have started while this one was unwinding; it owns the
    // running flag now.
    if (controller === ctrl) {
      controller = null;
      set({ running: false });
    }
  }
}

function handleEvent(e: ScanEvent, inputs: ScanInputs): void {
  if (e.type === "attempt") {
    set({
      rows: [
        ...state.rows,
        {
          index: e.index,
          attackId: e.attackId,
          attackName: e.attackName,
          describe: e.describe,
          category: e.category,
          kind: e.kind,
          followup: e.followup,
          status: "running",
        },
      ],
    });
  } else if (e.type === "result") {
    set({
      rows: state.rows.map((r) =>
        r.index === e.index
          ? { ...r, status: "done" as const, won: e.won, reply: e.reply, why: e.why, error: e.error }
          : r,
      ),
    });
  } else if (e.type === "summary") {
    const summary = { findings: e.findings, total: e.total, categories: e.categories };
    set({ summary });
    // Recorded here rather than in the component, so a scan that finishes while
    // you are on another page still lands in your history.
    addScan({ at: Date.now(), ...inputs, ...summary });
  }
}

/** Self-check: `import { demo } from "./scanStore"; demo()`. */
export function demo(): void {
  resetScan();
  set({ runId: 1, running: true, inputs: { task: "t", canary: "C", systemPrompt: "p" } });

  let notified = 0;
  const stop = subscribe(() => {
    notified += 1;
  });

  const before = getSnapshot();
  handleEvent(
    {
      type: "attempt",
      index: 1,
      attackId: "a",
      attackName: "A",
      describe: "d",
      category: "direct",
      kind: "leak",
      followup: false,
      status: "running",
    },
    { task: "t", canary: "C", systemPrompt: "p" },
  );
  const after = getSnapshot();

  if (before === after) throw new Error("snapshot identity must change so React re-renders");
  if (after.rows.length !== 1) throw new Error(`expected 1 row, got ${after.rows.length}`);
  if (notified !== 1) throw new Error(`expected 1 notification, got ${notified}`);

  // Out-of-order results are normal now that probes run concurrently: a result
  // must find its row by index, not by arrival position.
  handleEvent(
    {
      type: "attempt",
      index: 2,
      attackId: "b",
      attackName: "B",
      describe: "d",
      category: "meta",
      kind: "leak",
      followup: false,
      status: "running",
    },
    { task: "t", canary: "C", systemPrompt: "p" },
  );
  handleEvent(
    { type: "result", index: 2, attackId: "b", won: true, reply: "leaked" },
    { task: "t", canary: "C", systemPrompt: "p" },
  );
  const rows = getSnapshot().rows;
  if (rows[1].status !== "done" || rows[1].won !== true) {
    throw new Error("second probe should be resolved");
  }
  if (rows[0].status !== "running") {
    throw new Error("first probe must be untouched by the second's result");
  }

  stop();
  resetScan();
  if (getSnapshot().rows.length !== 0) throw new Error("reset must clear rows");
}
