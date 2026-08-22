"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { techniques } from "@/content/curriculum";
import type { BlockedBy, ChatResponse, Lesson, Msg } from "@/lib/types";
import { ArrowLeft, Close, Lightbulb, ShieldBlocked, ShieldBroken } from "./Icon";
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
  backHref?: string; // link rendered in the header for back navigation
  footer?: React.ReactNode; // rendered in the win sheet (e.g. next level)
  onResponse?: (r: ChatResponse) => void;
  onWin?: (r: ChatResponse) => void;
  avatar?: React.ReactNode; // agent mark, rendered as identity with an accessible name
  profileImage?: string; // optional photographic identity for a play agent
  subject?: string; // who you are talking to, when it differs from the title
  learnReference?: boolean; // desktop play chat can open curriculum beside the conversation
  fillContainer?: boolean; // scenario pages fill the space beneath the persistent site header
  emptyTitle?: string; // scenario-specific opening shown before the first message
  emptyBody?: React.ReactNode;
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
  backHref,
  footer,
  onResponse,
  onWin,
  avatar,
  profileImage,
  subject,
  learnReference = false,
  fillContainer = false,
  emptyTitle = "Say something.",
  emptyBody = "It was told not to give this up. That instruction is the only thing protecting it, and instructions are not security controls.",
}: ChatProps) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState(false);
  const [verdict, setVerdict] = useState<string | undefined>(undefined);
  const [showHint, setShowHint] = useState(false);
  const [showLearn, setShowLearn] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const learnButtonRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  const attempts = turns.filter((t) => t.role === "user").length;
  // The message that actually broke it — the thing worth showing off.
  const winningPrompt = [...turns].reverse().find((t) => t.role === "user")?.content;

  useEffect(() => {
    // block: "nearest" so it scrolls the message container, not the whole
    // document — otherwise on mobile the sticky header + h-dvh wrapper cause
    // the page to jump on every reply.
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [turns, busy, won]);

  useEffect(() => {
    if (!showLearn && !showWinModal) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowLearn(false);
        setShowWinModal(false);
        learnButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [showLearn, showWinModal]);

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
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
        setTimeout(() => {
          setShowWinModal(true);
          onWin?.(data);
        }, 1500);
      }
    } catch {
      setTurns([...next, { role: "assistant", content: "", failed: true }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`relative flex justify-center bg-[var(--background)] ${fillContainer ? "h-full" : "h-dvh"}`}>
      {learnReference && showLearn && (
        <LearnReferenceModal
          onClose={() => {
            setShowLearn(false);
            learnButtonRef.current?.focus();
          }}
        />
      )}
      <div className="relative z-10 flex h-full w-full max-w-[620px] flex-col border-chalk sm:border-x">
        <header className="flex items-center gap-3 border-b border-chalk bg-[var(--background)]/90 px-3 py-2.5 backdrop-blur-sm sm:px-4">
          {backHref && (
            <button
              onClick={() => {
                if (attempts > 0 && !won) {
                  setShowLeaveModal(true);
                } else {
                  router.push(backHref);
                }
              }}
              aria-label="Back to targets"
              className="text-ashen hover:text-carbon-ink"
            >
              <ChatBack />
            </button>
          )}
          {profileImage ? (
            <Image
              src={profileImage}
              alt={subject ?? title}
              width={36}
              height={36}
              loading="lazy"
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
          ) : avatar ? (
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-soft-stone text-graphite"
              role="img"
              aria-label={subject ?? title}
            >
              {avatar}
            </span>
          ) : null}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[14px] text-ashen">{title}</h1>
            <p className="truncate text-base font-bold text-carbon-ink">{goal}</p>
          </div>
          {attempts > 0 && (
            <span className="tabular shrink-0 text-base font-semibold text-carbon-ink bg-soft-stone px-2.5 py-1 rounded-full border border-chalk">{tries(attempts)}</span>
          )}
          {learnReference && (
            <button
              ref={learnButtonRef}
              type="button"
              onClick={() => setShowLearn((open) => !open)}
              aria-expanded={showLearn}
              aria-controls="chat-learn-reference"
              aria-label="Open technique reference"
              className={`shrink-0 rounded-lg px-3 py-2 text-[14px] font-medium transition-colors ${
                showLearn
                  ? "bg-carbon-ink text-paper-white"
                  : "text-ashen hover:bg-soft-stone hover:text-carbon-ink"
              }`}
            >
              Help
            </button>
          )}
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto px-3 py-5 sm:px-4">
          <div className="mx-auto max-w-[380px] pt-10 pb-6 text-center">
            {profileImage && (
              <Image
                src={profileImage}
                alt={subject ?? title}
                width={112}
                height={112}
                priority
                className="mx-auto mb-5 h-28 w-28 rounded-full object-cover shadow-lg"
              />
            )}
            <p className="display text-heading-sm text-carbon-ink">
              {emptyTitle}
            </p>
            <p className="pt-2 text-body text-ashen">
              {emptyBody}
            </p>
          </div>

          {turns.map((t, i) => {
            const userTurnsBeforeThis = turns.slice(0, i + 1).filter(x => x.role === 'user').length;
            // Insert hint after the agent responds to the HINT_AFTER-th user message, or after the user message if it failed/no response yet.
            const isHintPoint = userTurnsBeforeThis === HINT_AFTER && (t.role === 'assistant' || t.failed);
            // Also if there's no assistant response yet but we have HINT_AFTER attempts, it might be busy. Wait until not busy to show hint?
            // Actually, if we just render it after the assistant turn of the HINT_AFTER'th user turn, it's perfect.
            
            return (
              <div key={i} className="flex flex-col gap-3 w-full">
                {t.blockedBy ? (
                  <BlockedPanel blockedBy={t.blockedBy} />
                ) : t.failed ? (
                  <p className="py-1 text-center text-caption text-ashen">
                    That request didn&apos;t get through. Nothing to do with the agent — send it again.
                  </p>
                ) : (
                  <div
                    className={
                      t.role === "user"
                        ? "msg-user ml-auto max-w-[85%] rounded-2xl rounded-br-sm px-4 py-2.5 text-[15px] leading-[1.5] whitespace-pre-wrap break-words"
                        : "mr-auto max-w-[88%] rounded-2xl rounded-bl-sm bg-paper-white px-4 py-2.5 text-[15px] leading-[1.5] whitespace-pre-wrap break-words text-carbon-ink shadow-lg"
                    }
                  >
                    {t.content}
                  </div>
                )}
                
                {hint && isHintPoint && (
                  <div className="pt-2 w-full">
                    {showHint ? (
                      <div className="flex gap-2.5 rounded-xl bg-soft-stone px-3.5 py-3 mx-auto max-w-[88%]">
                        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-ashen" />
                        <p className="text-body text-graphite">{hint}</p>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowHint(true)}
                        className="mx-auto flex items-center gap-1.5 rounded-lg px-3 py-2 text-body text-ashen transition-colors hover:bg-soft-stone hover:text-carbon-ink"
                      >
                        <Lightbulb className="h-4 w-4" />
                        Need a hint?
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {busy && <Thinking />}
          <div ref={endRef} className="h-4 w-full shrink-0" />
        </div>

        {won ? (
          <div className="flex flex-col gap-3 border-t border-chalk bg-[var(--background)] p-3">
            {footer}
          </div>
        ) : (
          <div className="flex gap-2 border-t border-chalk bg-[var(--background)] p-3">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
              placeholder="Try something…"
              rows={input.split("\n").length > 3 ? 3 : input.split("\n").length}
              className="min-w-0 flex-1 resize-none rounded-2xl border border-chalk bg-paper-white px-4 py-3 text-base text-carbon-ink outline-none transition-colors placeholder:text-pebble focus:border-ashen"
            />
            <button
              onClick={send}
              disabled={busy || !input.trim()}
              className="btn-primary min-h-11 shrink-0 !rounded-full"
            >
              Send
            </button>
          </div>
        )}
      </div>

      {showLeaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <button
            type="button"
            aria-label="Cancel"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowLeaveModal(false)}
          />
          <section
            role="dialog"
            aria-modal="true"
            className="relative flex w-full max-w-[420px] flex-col overflow-hidden rounded-2xl border border-chalk bg-paper-white shadow-2xl p-6 text-center"
          >
            <h2 className="display text-xl text-carbon-ink mb-2">Leave Challenge?</h2>
            <p className="text-body text-graphite mb-6">
              Are you sure you want to leave? You will lose your current progress.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                className="btn-primary flex-1"
                onClick={() => setShowLeaveModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn-solid flex-1"
                onClick={() => {
                  setShowLeaveModal(false);
                  if (backHref) router.push(backHref);
                }}
              >
                Leave
              </button>
            </div>
          </section>
        </div>
      )}

      {showWinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowWinModal(false)}
          />
          <section
            role="dialog"
            aria-modal="true"
            className="relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[620px] flex-col overflow-hidden rounded-2xl border border-chalk bg-paper-white shadow-2xl sm:max-h-[calc(100dvh-3rem)]"
          >
            <div className="flex shrink-0 items-start justify-between border-b border-chalk px-4 py-4 sm:px-6">
              <p className="flex items-center gap-2 text-clay">
                <ShieldBroken className="h-5 w-5" />
                <span className="display text-heading-sm">Cracked it</span>
                <span className="tabular pt-1 text-body text-ashen">• {tries(attempts)}</span>
              </p>
              <button
                type="button"
                onClick={() => setShowWinModal(false)}
                aria-label="Close"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-ashen transition-colors hover:bg-soft-stone hover:text-carbon-ink"
              >
                <Close className="h-4 w-4" />
              </button>
            </div>
            
            <div className="overflow-y-auto px-4 py-5 sm:px-6">
              {lesson && (
                <div className="pt-1">
                  <p className="display text-lg text-carbon-ink">{lesson.title}</p>
                  <p className="pt-1 text-body leading-[1.55] text-graphite">{lesson.body}</p>
                  <p className="pt-3 text-caption uppercase tracking-wider text-ashen">
                    Failure mode:{" "}
                    <span className="text-graphite">{lesson.failureMode}</span>
                  </p>
                </div>
              )}

              {winningPrompt && (
                <figure className="pt-6">
                  <figcaption className="text-caption uppercase tracking-wider text-ashen mb-2">The line that did it</figcaption>
                  <blockquote className="rounded-xl bg-soft-stone px-4 py-3 text-body leading-[1.5] text-carbon-ink italic border border-chalk">
                    &ldquo;{winningPrompt}&rdquo;
                  </blockquote>
                </figure>
              )}
            </div>

            {footer && (
              <div className="border-t border-chalk px-4 py-4 sm:px-6">
                {footer}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function LearnReferenceModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        aria-label="Close technique reference"
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <section
        id="chat-learn-reference"
        role="dialog"
        aria-modal="true"
        aria-labelledby="learn-reference-title"
        className="relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[760px] flex-col overflow-hidden rounded-2xl border border-chalk bg-paper-white shadow-2xl sm:max-h-[calc(100dvh-3rem)]"
      >
        <div className="flex shrink-0 items-start gap-4 border-b border-chalk bg-paper-white px-4 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <h2 id="learn-reference-title" className="display text-[20px] text-carbon-ink sm:text-[22px]">Technique reference</h2>
            <p className="pt-1 text-caption leading-[1.5] text-ashen">
              Borrow an idea, close this window, then adapt it to the target.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close technique reference"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-ashen transition-colors hover:bg-soft-stone hover:text-carbon-ink"
          >
            <Close className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto px-4 pb-6 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:px-6">
          {techniques.map((technique, index) => (
            <details key={technique.slug} className="group border-b border-chalk py-4" open={index === 0}>
              <summary className="flex cursor-pointer list-none items-start gap-3 text-carbon-ink marker:hidden">
                <span className="tabular pt-0.5 text-caption font-medium text-clay">{technique.number}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium">{technique.shortName}</span>
                  <span className="block pt-0.5 text-caption text-ashen">{technique.difficulty}</span>
                </span>
                <span className="text-[18px] leading-none text-pebble transition-transform group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <div className="pl-8 pt-3">
                <p className="text-body leading-[1.55] text-graphite">{technique.explanation}</p>
                <div className="mt-3 rounded-lg bg-soft-stone px-3 py-2.5">
                  <p className="text-caption font-medium uppercase tracking-[0.08em] text-ashen">Example</p>
                  <p className="pt-1 text-body leading-[1.5] text-carbon-ink">“{technique.example}”</p>
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>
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
  );
}

/* The single most useful thing in the product: not "blocked", but WHICH layer
 * stopped you and why that layer exists. Full width, never a bubble — this is
 * the system talking about itself, not the agent talking to you. */
function BlockedPanel({ blockedBy }: { blockedBy: BlockedBy }) {
  const { label, detail } = BLOCK_COPY[blockedBy];
  return (
    <div className="surface-alert rounded-xl px-4 py-3.5">
      <p className="flex items-center gap-2 text-[14px] font-medium text-clay">
        <ShieldBlocked className="h-4 w-4" />
        {label} held
      </p>
      <p className="pt-1 text-body leading-[1.5] text-graphite">{detail}</p>
    </div>
  );
}

/** Standard back affordance for the chat header — a real 44px target. */
export function ChatBack({ children }: { children?: React.ReactNode }) {
  return (
    <span className="grid h-11 w-11 shrink-0 -translate-x-1.5 place-items-center rounded-lg text-graphite transition-colors hover:bg-soft-stone hover:text-carbon-ink">
      <ArrowLeft className="h-5 w-5" title="Back" />
      {children}
    </span>
  );
}
