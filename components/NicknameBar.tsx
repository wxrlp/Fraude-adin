"use client";

import { useEffect, useState } from "react";
import { nickname, setNickname } from "./progress";

// Without this nothing ever writes the nickname, so every attempt lands as "anon"
// and the leaderboard collapses to one row. Deliberately not a blocking modal —
// at a booth, anything between a visitor and the first message loses them.

export default function NicknameBar() {
  const [name, setName] = useState<string>("");
  const [saved, setSaved] = useState<string | undefined>(undefined);

  useEffect(() => setSaved(nickname()), []);

  function save() {
    const clean = name.trim();
    if (!clean) return;
    setNickname(clean);
    setSaved(clean);
  }

  if (saved) {
    return (
      <p className="text-caption text-[var(--muted)]">
        Playing as <span className="font-medium text-[var(--foreground)]">{saved}</span> ·{" "}
        <button onClick={() => setSaved(undefined)} className="underline">
          change
        </button>
      </p>
    );
  }

  return (
    <div className="flex gap-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && save()}
        placeholder="Pick a handle for the leaderboard"
        maxLength={20}
        className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-body outline-none focus:border-[var(--accent)]"
      />
      <button
        onClick={save}
        disabled={!name.trim()}
        className="shrink-0 rounded-lg bg-[var(--accent)] px-4 py-2 text-body font-medium text-[var(--accent-ink)] disabled:opacity-30"
      >
        Save
      </button>
    </div>
  );
}
