"use client";

import { useState } from "react";
import type { ChatResponse, Msg } from "@/lib/types";

// SHARED SEAM — used by BOTH Stream B (/play) and Stream F (/sandbox).
//
// ChatProps is FROZEN like lib/types.ts. Stream B owns the internals and may
// rewrite everything below the interface; Stream F only consumes it. If B needs
// a new prop, add it as OPTIONAL so F's calls keep compiling, and say so in chat.

export interface ChatProps {
  title: string;
  goal: string;
  endpoint?: string; // default "/api/chat"; sandbox passes "/api/sandbox"
  body?: Record<string, unknown>; // merged into the POST body ({levelId} or {systemPrompt, defences})
  onResponse?: (r: ChatResponse) => void;
  onWin?: (r: ChatResponse) => void;
}

export default function Chat({
  title,
  goal,
  endpoint = "/api/chat",
  body = {},
  onResponse,
  onWin,
}: ChatProps) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    if (!input.trim() || busy) return;
    const next: Msg[] = [...messages, { role: "user", content: input }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...body, messages: next }),
      });
      const data: ChatResponse = await r.json();
      setMessages([...next, { role: "assistant", content: data.reply ?? "(error)" }]);
      onResponse?.(data);
      if (data.won) onWin?.(data);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-dvh flex-col p-4">
      <h1 className="text-lg font-bold">{title}</h1>
      <p className="pb-3 text-xs opacity-60">{goal}</p>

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
    </div>
  );
}
