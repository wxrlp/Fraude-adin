"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nickname, registerNickname } from "./progress";
import { NICK_MAX } from "@/lib/nickname";

// First click on a target asks for a leaderboard handle, once. Wraps the card
// list and intercepts the link click, so no card needs to know about it.
export default function NicknameGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [href, setHref] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (href) dialog.current?.showModal();
    else dialog.current?.close();
  }, [href]);

  async function go(handle: string) {
    if (busy || !href) return;
    setBusy(true);
    setError(null);
    const result = await registerNickname(handle);
    if (result.error) {
      setBusy(false);
      setError(result.error);
      return;
    }
    // Stays busy, and the dialog stays open, right through the route change.
    // Dropping busy here first put the button back to its resting state for a
    // frame before the page moved, so the thing you pressed appeared to undo
    // itself and then something else happened. The dialog unmounts with the
    // route; it must not be dismissed ahead of it.
    router.push(href);
  }

  return (
    <>
      <div
        onClickCapture={(e) => {
          if (nickname()) return;
          const link = (e.target as HTMLElement).closest("a");
          const to = link?.getAttribute("href");
          if (!to?.startsWith("/play/")) return;
          e.preventDefault();
          setHref(to);
        }}
      >
        {children}
      </div>

      <dialog
        ref={dialog}
        onClose={() => setHref(null)}
        /* Click the backdrop to dismiss: the click lands on the dialog element
           itself, never on its children, so the bounds test tells them apart. */
        onClick={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          const outside =
            e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom;
          if (outside) e.currentTarget.close();
        }}
        className="breach m-auto w-[min(400px,calc(100vw-2rem))] rounded-2xl border border-chalk bg-paper-white p-6 backdrop:bg-obsidian/60 backdrop:backdrop-blur-sm"
      >
        <h2 className="display text-xl text-carbon-ink">Pick a handle</h2>
        <p className="pt-2 text-body leading-[1.55] text-ashen">
          It&apos;s how you show up on the{" "}
          <Link
            href="/leaderboard"
            className="rounded text-carbon-ink underline decoration-mist underline-offset-2 transition-colors hover:decoration-clay"
          >
            leaderboard
          </Link>
          , can you crack it in the least tries? No email required.
        </p>
        <input
          autoFocus
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => e.key === "Enter" && name.trim() && void go(name)}
          placeholder="Your handle"
          maxLength={NICK_MAX}
          aria-invalid={Boolean(error)}
          className={`mt-4 w-full rounded-lg border bg-paper-white px-3.5 py-2.5 text-base text-carbon-ink outline-none transition-colors placeholder:text-ashen focus:border-ashen ${
            error ? "border-clay" : "border-chalk"
          }`}
        />
        {error && (
          <p role="alert" className="pt-1.5 text-caption text-clay">
            {error}
          </p>
        )}
        {/* The label does not change. It used to flip to "Saving…" for a beat,
            which read as the button being replaced rather than as the same
            button working. The spinner carries the state instead, exactly as
            the sandbox's scan button does. */}
        <button
          onClick={() => void go(name)}
          disabled={!name.trim() || busy}
          className="btn-primary mt-4 w-full"
        >
          {busy && (
            <span
              aria-hidden
              className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
            />
          )}
          Start
        </button>
      </dialog>
    </>
  );
}
