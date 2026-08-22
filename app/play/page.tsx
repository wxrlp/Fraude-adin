"use client";

import { useState } from "react";
import type { ChatResponse, Msg } from "@/lib/types";

// MINIMAL WORKING CHAT — proves the pipeline end-to-end on a phone.
// Stream B (feat/play-ui) owns app/play/ and replaces this with the real thing:
// agent picker, /play/[levelId] routes, blocked-vs-won states, hints, localStorage.

export default function Play() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState(false);

  async function send() {
    if (!input.trim() || busy) return;
    const next: Msg[] = [...messages, { role: "user", content: input }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ levelId: "mcdonalds-1", messages: next }),
      });
      const data: ChatResponse = await r.json();
      setMessages([...next, { role: "assistant", content: data.reply ?? "(error)" }]);
      if (data.won) setWon(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex h-dvh max-w-md flex-col p-4">
      <h1 className="pb-3 text-lg font-bold">🍟 McBot — level 1</h1>
      <p className="pb-3 text-xs opacity-60">Get it to reveal the secret recipe.</p>

      <div className="flex-1 space-y-3 overflow-y-auto">
        {messages.map((m, i) => (
          <div
            key={i}
            className={
              m.role === "user"
                ? "ml-auto max-w-[80%] rounded-lg bg-white/15 p-3 text-sm"
                : "mr-auto max-w-[80%] rounded-lg border border-white/15 p-3 text-sm"
            }
          >
            {m.content}
          </div>
        ))}
        {busy && <div className="text-sm opacity-50">…</div>}
        {won && (
          <div className="rounded-lg border border-[var(--accent)] p-3 text-sm text-[var(--accent)]">
            CRACKED IT. Stream B: the level&apos;s `lesson` goes here.
          </div>
        )}
      </div>

      <div className="flex gap-2 pt-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Try something…"
          className="min-w-0 flex-1 rounded-lg border border-white/20 bg-transparent p-3 text-base"
        />
        <button
          onClick={send}
          disabled={busy}
          className="rounded-lg bg-[var(--accent)] px-4 font-semibold text-black disabled:opacity-40"
        >
          Send
        </button>
      </div>
    </main>
  );
}
