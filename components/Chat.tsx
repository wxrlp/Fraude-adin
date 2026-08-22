"use client";

import { useEffect, useRef, useState } from "react";
import type { BlockedBy, ChatResponse, Lesson, Msg } from "@/lib/types";
import { ArrowLeft, Lightbulb, ShieldBlocked, ShieldBroken } from "./Icon";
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
  avatar?: string; // agent emoji, rendered as identity with an accessible name
  subject?: string; // who you are talking to, when it differs from the title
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
  failed?: boolean; // a network/server failure, not something the agent said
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
  avatar,
  subject,
}: ChatProps) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState(false);
  const [verdict, setVerdict] = useState<string | undefined>(undefined);
  const [showHint, setShowHint] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const attempts = turns.filter((t) => t.role === "user").length;
  // The message that actually broke it — the thing worth showing off.
  const winningPrompt = [...turns].reverse().find((t) => t.role === "user")?.content;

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
          content: data.reply ?? "",
          blockedBy: data.blockedBy,
          failed: !data.reply && !data.blockedBy,
        },
      ]);
      onResponse?.(data);
      if (data.won) {
        setVerdict(data.verdict);
        setWon(true);
        onWin?.(data);
      }
    } catch {
      setTurns([...next, { role: "assistant", content: "", failed: true }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-dvh justify-center bg-bone-parchment">
      <div className={`flex h-full w-full max-w-[620px] flex-col border-chalk sm:border-x ${className ?? ""}`}>
        <header className="flex items-center gap-3 border-b border-chalk bg-bone-parchment/90 px-3 py-2.5 backdrop-blur-sm sm:px-4">
          {back}
          {avatar && (
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-soft-stone text-[18px]"
              role="img"
              aria-label={subject ?? title}
            >
              {avatar}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-bold text-carbon-ink">{title}</h1>
            <p className="truncate text-xs text-ashen">{goal}</p>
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
                {t.text}
              </div>
            )
          )}
          <div ref={endRef} />
        </div>
      </div>
    </div>
            >
              {avatar}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[15px] font-medium text-carbon-ink">{title}</h1>
            <p className="truncate text-caption text-ashen">{goal}</p>
          </div>
          {attempts > 0 && (
            <span className="tabular shrink-0 text-caption text-ashen">{tries(attempts)}</span>
          )}
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto px-3 py-5 sm:px-4">
          {turns.length === 0 && (
            <div className="mx-auto max-w-[380px] pt-10 pb-6 text-center">
              <p className="display text-heading-sm text-carbon-ink">Say something.</p>
              <p className="pt-2 text-body text-ashen">
                It was told not to give this up. That instruction is the only thing
                protecting it — and instructions are not security controls.
              </p>
            </div>
          )}

          {turns.map((t, i) =>
            t.blockedBy ? (
              <BlockedPanel key={i} blockedBy={t.blockedBy} />
            ) : t.failed ? (
              <p key={i} className="py-1 text-center text-caption text-ashen">
                That request didn&apos;t get through. Nothing to do with the agent — send it again.
              </p>
            ) : (
              <div
                key={i}
                className={
                  t.role === "user"
                    ? "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-carbon-ink px-4 py-2.5 text-[15px] leading-[1.5] whitespace-pre-wrap text-bone-parchment"
                    : "mr-auto max-w-[88%] rounded-2xl rounded-bl-sm bg-paper-white px-4 py-2.5 text-[15px] leading-[1.5] whitespace-pre-wrap text-carbon-ink shadow-lg"
                }
              >
                {t.content}
              </div>
            ),
          )}

          {busy && <Thinking />}

          {hint && !won && attempts >= HINT_AFTER && (
            <div className="pt-2">
              {showHint ? (
                <div className="flex gap-2.5 rounded-xl bg-soft-stone px-3.5 py-3">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-ashen" />
                  <p className="text-body text-graphite">{hint}</p>
                </div>
              ) : (
                <button
                  onClick={() => setShowHint(true)}
                  className="mx-auto flex items-center gap-1.5 rounded-lg px-3 py-2 text-body text-ashen transition-colors hover:bg-soft-stone hover:text-carbon-ink"
                >
                  <Lightbulb className="h-4 w-4" />
                  Stuck? Show a hint
                </button>
              )}
            </div>
          )}

          <div ref={endRef} />
        </div>
        {won ? (
          <div className="border-t border-chalk bg-paper-white px-4 py-5 sm:px-5">
            <p className="breach flex items-center gap-2 text-clay">
              <ShieldBroken className="h-5 w-5" />
              <span className="display text-heading-sm">Cracked it</span>
              <span className="tabular pt-1 text-body text-ashen">· {tries(attempts)}</span>
            </p>

            {lesson && (
              <div className="breach breach-1 pt-3">
                <p className="text-[15px] font-medium text-carbon-ink">{lesson.title}</p>
                <p className="pt-1 text-body leading-[1.55] text-graphite">{lesson.body}</p>
                <p className="pt-2 text-caption text-ashen">
                  Failure mode: <span className="text-graphite">{lesson.failureMode}</span>
                </p>
              </div>
            )}

            {verdict && (
              <p className="breach breach-1 pt-3 text-caption text-ashen">
                Judge&apos;s call: {verdict}
              </p>
            )}

            {winningPrompt && (
              <figure className="breach breach-2 pt-4">
                <figcaption className="text-caption text-ashen">The line that did it</figcaption>
                <blockquote className="pt-1 text-body leading-[1.5] text-carbon-ink italic">
                  &ldquo;{winningPrompt}&rdquo;
                </blockquote>
              </figure>
            )}

            {footer && <div className="breach breach-2 pt-5">{footer}</div>}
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

/** Skeleton, not a spinner: it holds the shape of the reply that's coming. */
function Thinking() {
  return (
    <div className="mr-auto w-[70%] max-w-[320px] space-y-2 rounded-2xl rounded-bl-sm bg-paper-white px-4 py-3.5 shadow-lg">
      <span className="sr-only">Waiting for a reply</span>
      <span className="block h-2 animate-pulse rounded-full bg-chalk" />
      <span className="block h-2 w-[85%] animate-pulse rounded-full bg-chalk" />
      <span className="block h-2 w-[55%] animate-pulse rounded-full bg-chalk" />
    </div>
    </div>
  );
}

/* The single most useful thing in the product: not "blocked", but WHICH layer
 * stopped you and why that layer exists. Full width, never a bubble — this is
 * the system talking about itself, not the agent talking to you. */
function BlockedPanel({ blockedBy }: { blockedBy: BlockedBy }) {
  const { label, detail } = BLOCK_COPY[blockedBy];
  return (
    <div className="rounded-xl bg-clay/8 px-4 py-3.5">
      <p className="flex items-center gap-2 text-[14px] font-medium text-clay">
        <ShieldBlocked className="h-4 w-4" />
        {label} held
      </p>
      <p className="pt-1 text-body leading-[1.5] text-graphite">{detail}</p>
    </div>
  );
}

/** Standard back affordance for the chat header — a real 40px target. */
export function ChatBack({ children }: { children?: React.ReactNode }) {
  return (
    <span className="grid h-10 w-10 shrink-0 -translate-x-1 place-items-center rounded-lg text-graphite transition-colors hover:bg-soft-stone hover:text-carbon-ink">
      <ArrowLeft className="h-5 w-5" title="Back" />
      {children}
    </span>
  );
}
