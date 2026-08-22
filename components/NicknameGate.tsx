"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nickname, registerNickname } from "./progress";

// First click on a target asks for a leaderboard handle, once. Wraps the card
// list and intercepts the link click, so no card needs to know about it.
export default function NicknameGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [href, setHref] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (href) dialog.current?.showModal();
    else dialog.current?.close();
  }, [href]);

  async function go(handle: string) {
    if (busy || !href) return;
    setBusy(true);
    await registerNickname(handle);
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
        className="breach m-auto w-[min(400px,calc(100vw-2rem))] rounded-2xl border border-chalk bg-paper-white p-6 backdrop:bg-obsidian/60 backdrop:backdrop-blur-sm"
      >
        <h2 className="display text-xl text-carbon-ink">Pick a handle</h2>
        <p className="pt-2 text-body leading-[1.55] text-ashen">
          It&apos;s how you show up on the leaderboard.
        </p>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && name.trim() && void go(name)}
          placeholder="Your handle"
          maxLength={20}
          className="mt-4 w-full rounded-lg border border-chalk bg-paper-white px-3.5 py-2.5 text-base text-carbon-ink outline-none transition-colors placeholder:text-pebble focus:border-ashen"
        />
        <div className="flex items-center justify-end gap-2 pt-4">
          <button
            onClick={() => void go("anon")}
            disabled={busy}
            className="rounded-lg px-3 py-2 text-sm text-ashen transition-colors hover:text-carbon-ink"
          >
            Skip
          </button>
          <button
            onClick={() => void go(name)}
            disabled={!name.trim() || busy}
            className="btn-primary"
          >
            {busy ? "Saving…" : "Start"}
          </button>
        </div>
      </dialog>
    </>
  );
}
