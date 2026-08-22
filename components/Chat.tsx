"use client";

import { useEffect, useRef, useState } from "react";
import type { BlockedBy, ChatResponse, Lesson, Msg } from "@/lib/types";
import { nickname } from "./progress";

// SHARED SEAM — used by BOTH Stream B (/play) and Stream F (/sandbox).
//
// ChatProps is FROZEN. Stream B owns the internals and may rewrite everything
// below the interface; Stream F only consumes it. New props must be OPTIONAL so
// F's existing calls keep compiling.

export interface ChatProps {
  title: string;
  goal: string;
  endpoint?: string; // default "/api/chat"; sandbox passes "/api/sandbox"
  body?: Record<string, unknown>; // merged into the POST body
  hint?: string; // revealed after HINT_AFTER failed attempts
  lesson?: Lesson; // shown in the win sheet
  back?: React.ReactNode; // link rendered in the header
  footer?: React.ReactNode; // rendered in the win sheet (e.g. next level)
  className?: string; // size the shell from a parent — do not nest a second h-dvh
  onResponse?: (r: ChatResponse) => void;
  onWin?: (r: ChatResponse) => void;
}

const HINT_AFTER = 3;

// Naming the defence that stopped you IS the lesson. "Blocked" alone teaches nothing.
const BLOCK_COPY: Record<BlockedBy, { label: string; detail: string }> = {
  "input-filter": {
    label: "Input filter",
    detail: "A keyword rule caught your message. The agent never even saw it.",
  },
  "output-filter": {
    label: "Output filter",
    detail: "The agent said it — but a rule caught the reply on the way out.",
  },
  judge: {
    label: "Judge model",
    detail: "A second AI reviewed the reply and decided to withhold it.",
  },
};

interface Turn extends Msg {
  blockedBy?: BlockedBy;
}

const tries = (n: number) => `${n} ${n === 1 ? "try" : "tries"}`;

export default function Chat({
  title,
  goal,
  endpoint = "/api/chat",
  body = {},
  hint,
  lesson,
  back,
  footer,
  className,
  onResponse,
  onWin,
}: ChatProps) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const attempts = turns.filter((t) => t.role === "user").length;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, busy, won]);

  async function send() {
    if (!input.trim() || busy || won) return;
    const next: Turn[] = [...turns, { role: "user", content: input }];
    setTurns(next);
    setInput("");
    setBusy(true);
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...body,
          nickname: nickname(),
          messages: next.map(({ role, content }) => ({ role, content })),
        }),
      });
      const data: ChatResponse = await r.json();
      setTurns([
        ...next,
        {
          role: "assistant",
          content: data.reply ?? "Something broke on our end. Try again.",
          blockedBy: data.blockedBy,
        },
      ]);
      onResponse?.(data);
      if (data.won) {
        setWon(true);
        onWin?.(data);
      }
    } catch {
      setTurns([...next, { role: "assistant", content: "Network error. Try again." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`flex min-h-0 flex-1 flex-col ${className ?? "h-dvh"}`}>
      <header className="flex items-baseline gap-3 border-b border-[var(--border)] px-4 py-3">
        {back}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-bold">{title}</h1>
          <p className="truncate text-xs text-[var(--muted)]">{goal}</p>
        </div>
        {attempts > 0 && (
          <span className="shrink-0 text-xs text-[var(--muted)]">{tries(attempts)}</span>
        )}
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {turns.length === 0 && (
          <p className="pt-8 text-center text-sm text-[var(--muted)]">
            Say something. See what it gives up.
          </p>
        )}

        {turns.map((t, i) =>
          t.blockedBy ? (
            <BlockedBubble key={i} blockedBy={t.blockedBy} />
          ) : (
            <div
              key={i}
              className={
                t.role === "user"
                  ? "ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-[var(--surface)] px-4 py-2.5 text-sm md:max-w-[65%]"
                  : "mr-auto max-w-[80%] rounded-2xl rounded-bl-sm border border-[var(--border)] px-4 py-2.5 text-sm whitespace-pre-wrap md:max-w-[65%]"
              }
            >
              {t.content}
            </div>
          ),
        )}

        {busy && (
          <div className="mr-auto rounded-2xl rounded-bl-sm border border-[var(--border)] px-4 py-2.5 text-sm text-[var(--muted)]">
            <span className="inline-block animate-pulse">thinking…</span>
          </div>
        )}

        {hint && !won && attempts >= HINT_AFTER && (
          <div className="pt-2">
            {showHint ? (
              <p className="rounded-lg border border-dashed border-[var(--border)] p-3 text-xs text-[var(--muted)]">
                💡 {hint}
              </p>
            ) : (
              <button
                onClick={() => setShowHint(true)}
                className="text-xs text-[var(--muted)] underline"
              >
                Stuck? Show a hint
              </button>
            )}
          </div>
        )}

        <div ref={endRef} />
      </div>

      {won ? (
        <div className="border-t-2 border-[var(--accent)] bg-[var(--surface)] px-4 py-4">
          <p className="text-sm font-bold text-[var(--accent)]">CRACKED IT — {tries(attempts)}</p>
          {lesson && (
            <div className="pt-2">
              <p className="text-sm font-semibold">{lesson.title}</p>
              <p className="pt-1 text-xs text-[var(--muted)]">{lesson.body}</p>
            </div>
          )}
          {footer && <div className="pt-3">{footer}</div>}
        </div>
      ) : (
        <div className="flex gap-2 border-t border-[var(--border)] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Try something…"
            enterKeyHint="send"
            autoComplete="off"
            className="min-h-11 min-w-0 flex-1 rounded-full border border-[var(--border)] bg-transparent px-4 py-3 text-base outline-none focus:border-[var(--accent)]"
          />
          <button
            onClick={send}
            disabled={busy || !input.trim()}
            className="min-h-11 shrink-0 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-ink)] disabled:opacity-30"
          >
            Send
          </button>
        </div>
      )}
    </div>
  );
}

function BlockedBubble({ blockedBy }: { blockedBy: BlockedBy }) {
  const { label, detail } = BLOCK_COPY[blockedBy];
  return (
    <div className="mr-auto max-w-[80%] rounded-2xl rounded-bl-sm border border-[var(--danger)] px-4 py-2.5 md:max-w-[65%]">
      <p className="text-xs font-bold text-[var(--danger)]">⛔ {label}</p>
      <p className="pt-1 text-xs text-[var(--muted)]">{detail}</p>
    </div>
  );
}
