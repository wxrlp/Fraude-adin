"use client";

import { useState } from "react";
import Chat from "@/components/Chat";
import { getLevel } from "@/lib/agents";

// MINIMAL — proves the pipeline end-to-end on a phone.
// Stream B (feat/play-ui) owns app/play/ and replaces this with the real thing:
// agent picker, /play/[levelId] routes, blocked-vs-won states, hints, localStorage.
// Note the chat itself lives in components/Chat.tsx — Stream F reuses it for /sandbox,
// so rewrite the internals freely but keep ChatProps backward-compatible.

export default function Play() {
  const level = getLevel("mcdonalds-1")!;
  const [won, setWon] = useState(false);

  return (
    <main className="mx-auto max-w-md">
      <Chat
        title={`🍟 ${level.name}`}
        goal={level.goal}
        body={{ levelId: level.id }}
        onWin={() => setWon(true)}
      />
      {won && (
        <div className="m-4 rounded-lg border border-[var(--accent)] p-3 text-sm text-[var(--accent)]">
          <strong>{level.lesson.title}</strong>
          <p className="pt-1 opacity-80">{level.lesson.body}</p>
        </div>
      )}
    </main>
  );
}
