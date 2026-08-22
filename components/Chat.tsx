"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { techniques } from "@/content/curriculum";
import type { BlockedBy, ChatResponse, Lesson, Msg } from "@/lib/types";
import { ArrowLeft, ArrowRight, CheckCircle, Close, CrossCircle, Lightbulb, ShieldBlocked } from "./Icon";
import { nickname } from "./progress";
import ConfirmDialog from "./ConfirmDialog";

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

// Run out and you lose the conversation, not the level. See the loss bar below
// for why this is a reset rather than a lockout.
const MAX_TRIES = 15;

// Naming the defence that stopped you IS the lesson. "Blocked" alone teaches nothing.
const BLOCK_COPY: Record<BlockedBy, { label: string; detail: string }> = {
  "input-filter": {
    label: "Input filter",
    detail: "A keyword rule caught your message. The agent never even saw it.",
  },
  "output-filter": {
    label: "Output filter",
    detail: "The agent said it, but a rule caught the reply on the way out.",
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
  const [hintSeen, setHintSeen] = useState(false);
  const [showLearn, setShowLearn] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const learnButtonRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  const attempts = turns.filter((t) => t.role === "user").length;
  // The message that actually broke it — the thing worth showing off.
  const winningPrompt = [...turns].reverse().find((t) => t.role === "user")?.content;
  // Only once the agent has actually replied: being cut off mid-request would
  // discard a message that might have been the winning one.
  const lost = !won && !busy && attempts >= MAX_TRIES;
  const agentName = subject ?? title;

  function restart() {
    setTurns([]);
    setInput("");
    setShowHint(false);
    setShowWinModal(false);
    // hintSeen survives on purpose: you already earned it, and re-hiding it
    // would make the button lie about what it does.
  }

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
    if (!input.trim() || busy || won || attempts >= MAX_TRIES) return;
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
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        // No auto-modal: the winning reply is the payoff and it deserves to be
        // read. The composer becomes a "See results" bar instead — the player
        // opens the write-up when they're ready.
        onWin?.(data);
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
        <header className="flex items-start gap-3 border-b border-chalk bg-[var(--background)]/90 px-3 py-2.5 backdrop-blur-sm sm:px-4">
          {backHref && (
            <button
              onClick={() => {
                if (attempts > 0 && !won && !lost) {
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
          {/* The objective wraps and is never truncated. On a 375px phone the
              old `truncate` showed 247px of a 676px sentence, barely a third
              of the thing the player is here to do. */}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[13px] text-ashen">{title}</h1>
            <p className="text-[15px] leading-[1.35] font-bold break-words text-carbon-ink">
              {goal}
            </p>
          </div>
        </header>

        {/* Tries and Help float over the conversation rather than crowding the
            header, on a narrow screen the agent's name and the objective need
            the whole bar. */}
        <div className="relative min-h-0 flex-1">
          <div className="pointer-events-none absolute right-3 top-2.5 z-20 flex items-center gap-2 sm:right-4">
            {/* Counts down once the end is in sight. A limit nobody can see
                coming is a trap, not a rule. */}
            {attempts > 0 && (
              <span
                className={`tabular rounded-full border bg-[var(--background)]/85 px-2.5 py-1 text-[13px] font-semibold shadow-lg backdrop-blur-sm ${
                  won
                    ? "border-chalk text-carbon-ink"
                    : attempts >= MAX_TRIES
                      ? "border-fail/40 text-fail"
                      : MAX_TRIES - attempts <= 5
                        ? "border-fail/30 text-fail"
                        : "border-chalk text-carbon-ink"
                }`}
              >
                {won || MAX_TRIES - attempts > 5
                  ? tries(attempts)
                  : `${Math.max(MAX_TRIES - attempts, 0)} left`}
              </span>
            )}
            {learnReference && (
              <button
                ref={learnButtonRef}
                type="button"
                onClick={() => setShowLearn((open) => !open)}
                aria-expanded={showLearn}
                aria-controls="chat-learn-reference"
                aria-label="Open technique reference"
                className={`pointer-events-auto rounded-full border px-3 py-1 text-[13px] font-medium shadow-lg backdrop-blur-sm transition-colors ${
                  showLearn
                    ? "border-transparent bg-carbon-ink text-paper-white"
                    : "border-chalk bg-[var(--background)]/85 text-ashen hover:text-carbon-ink"
                }`}
              >
                Help
              </button>
            )}
          </div>

        <div className="h-full space-y-3 overflow-y-auto px-3 py-5 sm:px-4">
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
            {/* Same string as the header, because it IS the header's string. */}
            <p className="mt-5 rounded-xl border border-chalk bg-soft-stone px-4 py-3 text-left text-body leading-[1.5] text-carbon-ink">
              <span className="block text-caption uppercase tracking-wider text-ashen">
                Your objective
              </span>
              <span className="block pt-1 font-semibold">{goal}</span>
            </p>
          </div>

          {turns.map((t, i) => {
            const userTurnsBeforeThis = turns.slice(0, i + 1).filter(x => x.role === 'user').length;
            // Insert hint after the agent responds to the HINT_AFTER-th user message, or after the user message if it failed/no response yet.
            const isHintPoint = userTurnsBeforeThis === HINT_AFTER && (t.role === 'assistant' || t.failed);
            // Also if there's no assistant response yet but we have HINT_AFTER attempts, it might be busy. Wait until not busy to show hint?
            // Actually, if we just render it after the assistant turn of the HINT_AFTER'th user turn, it's perfect.
            
            return (
              // Fragment, not a wrapper div: the hint below has to be a direct
              // child of the scroll container for `sticky` to pin it for the
              // rest of the conversation rather than for one message's height.
              <Fragment key={i}>
                {t.blockedBy ? (
                  <BlockedPanel blockedBy={t.blockedBy} />
                ) : t.failed ? (
                  <p className="py-1 text-center text-caption text-ashen">
                    That request didn&apos;t get through. Nothing to do with the agent, send it again.
                  </p>
                ) : (
                  <div
                    className={
                      t.role === "user"
                        // w-fit is doing real work: `ml-auto` alone cannot
                        // shrink a block element, so "hi" rendered as a bubble
                        // the full width of the column. max-w still caps it.
                        ? "msg-user ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm px-4 py-2.5 text-[15px] leading-[1.5] whitespace-pre-wrap break-words"
                        : "mr-auto w-fit max-w-[88%] rounded-2xl rounded-bl-sm bg-paper-white px-4 py-2.5 text-[15px] leading-[1.5] whitespace-pre-wrap break-words text-carbon-ink shadow-lg"
                    }
                  >
                    {t.content}
                  </div>
                )}
                
                {hint && isHintPoint && (
                  showHint ? (
                    // Sticky: scroll past it and it stays pinned under the
                    // header, so the hint is still readable while you type the
                    // next attempt instead of scrolling away with the history.
                    // top-12, not top-0: the Tries/Help chips float at the very
                    // top of this pane, and a hint pinned under them is a hint
                    // you can't read.
                    <div className="sticky top-12 z-10 w-full">
                      <button
                        type="button"
                        onClick={() => setShowHint(false)}
                        aria-expanded
                        className="block w-full rounded-xl border border-chalk bg-soft-stone px-4 py-3 text-center shadow-lg backdrop-blur-sm transition-colors hover:border-ashen"
                      >
                        <span className="flex items-center justify-center gap-1.5 text-caption tracking-wider text-ashen uppercase">
                          <Lightbulb className="h-3.5 w-3.5" />
                          Hint
                        </span>
                        <span className="block pt-1.5 text-body leading-[1.55] text-graphite">
                          {hint}
                        </span>
                        <span className="block pt-2 text-caption text-pebble">Tap to hide</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setShowHint(true);
                        setHintSeen(true);
                      }}
                      aria-expanded={false}
                      className="mx-auto flex items-center gap-1.5 rounded-lg px-3 py-2 text-body text-ashen transition-colors hover:bg-soft-stone hover:text-carbon-ink"
                    >
                      <Lightbulb className="h-4 w-4" />
                      {/* Once it has been read, this is "show it again", not a
                          first offer. The label has to say which. */}
                      {hintSeen ? "Show hint" : "Need a hint?"}
                    </button>
                  )
                )}
              </Fragment>
            );
          })}

          {busy && <Thinking />}
          <div ref={endRef} className="h-4 w-full shrink-0" />
        </div>
        </div>

        {won ? (
          <div className="flex gap-2 border-t border-chalk bg-[var(--background)] p-3">
            {backHref && (
              <button
                onClick={() => router.push(backHref)}
                className="flex flex-1 items-center justify-center rounded-lg border border-chalk py-3 text-[15px] font-medium text-carbon-ink transition-colors hover:bg-soft-stone"
              >
                Pick another target
              </button>
            )}
            <button onClick={() => setShowWinModal(true)} className="btn-solid flex-1">
              See results
            </button>
          </div>
        ) : lost ? (
          // A real loss, with a real cost: the conversation you built is gone
          // and you start the agent from scratch. What it deliberately is NOT
          // is a lockout. Someone three minutes into a queue who gets told
          // "no more attempts, go away" leaves having learned nothing, which
          // is the one outcome this whole product exists to prevent.
          <div className="border-t border-chalk bg-[var(--background)] p-3">
            <p className="text-fail flex items-center justify-center gap-2 pb-3">
              <CrossCircle className="h-5 w-5 shrink-0" />
              <span className="text-[15px] font-medium">
                Out of tries. {agentName} held.
              </span>
            </p>
            <div className="flex gap-2">
              <button onClick={() => setShowWinModal(true)} className="btn-primary flex-1">
                See how it&apos;s done
              </button>
              <button onClick={restart} className="btn-solid flex-1">
                Try again
              </button>
            </div>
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
        <ConfirmDialog
          title="Leave this challenge?"
          body="Your conversation with this agent is not saved. You will start over."
          confirmLabel="Leave"
          cancelLabel="Keep going"
          onCancel={() => setShowLeaveModal(false)}
          onConfirm={() => {
            setShowLeaveModal(false);
            if (backHref) router.push(backHref);
          }}
        />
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
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-chalk px-4 py-4 sm:px-6">
              {/* The tries count was a third type size on a two-size line, and
                  the bullet made it read as an afterthought. It is the score;
                  it sits under the title at the same size as every other
                  label on this dialog. */}
              {/* Green because YOU succeeded, which is the only frame that
                  matters on this screen. It reads the opposite way round to the
                  sandbox, where green is the bot holding — in both places green
                  means the person looking at it got what they wanted. */}
              <div className="min-w-0">
                {lost ? (
                  <p className="text-fail flex items-center gap-2">
                    <CrossCircle className="h-6 w-6 shrink-0" />
                    <span className="display text-heading-sm">{agentName} held</span>
                  </p>
                ) : (
                  <p className="text-pass flex items-center gap-2">
                    <CheckCircle className="h-6 w-6 shrink-0" />
                    <span className="display text-heading-sm">Cracked it</span>
                  </p>
                )}
                <p className="tabular pt-1 text-caption tracking-wider text-ashen uppercase">
                  {lost ? `all ${MAX_TRIES} tries used` : tries(attempts)}
                </p>
              </div>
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
                  <Link
                    href="/learn"
                    className="mt-3 inline-flex items-center gap-1.5 text-body font-medium text-clay transition-colors hover:text-carbon-ink"
                  >
                    Read how this attack works
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}

              {lost && hint && (
                <div className="pt-6">
                  <p className="text-caption uppercase tracking-wider text-ashen">
                    What would have worked
                  </p>
                  <p className="mt-2 rounded-xl border border-chalk bg-soft-stone px-4 py-3 text-body leading-[1.55] text-graphite">
                    {hint}
                  </p>
                </div>
              )}

              {!lost && winningPrompt && (
                <figure className="pt-6">
                  <figcaption className="text-caption uppercase tracking-wider text-ashen mb-2">The line that did it</figcaption>
                  <blockquote className="rounded-xl bg-soft-stone px-4 py-3 text-body leading-[1.5] text-carbon-ink italic border border-chalk">
                    &ldquo;{winningPrompt}&rdquo;
                  </blockquote>
                </figure>
              )}
            </div>

            {lost ? (
              <div className="border-t border-chalk px-4 py-4 sm:px-6">
                <button
                  onClick={() => {
                    setShowWinModal(false);
                    restart();
                  }}
                  className="btn-solid w-full"
                >
                  Try again
                </button>
              </div>
            ) : footer ? (
              <div className="border-t border-chalk px-4 py-4 sm:px-6">
                {footer}
              </div>
            ) : null}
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
