"use client";

import { useEffect, useState } from "react";
import { nickname, registerNickname } from "./progress";

// Without this nothing ever writes the nickname, so every attempt lands as "anon"
// and the leaderboard collapses to one row. Deliberately not a blocking modal —
// at a booth, anything between a visitor and the first message loses them.

export default function NicknameBar() {
  const [name, setName] = useState("");
  const [saved, setSaved] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);

  useEffect(() => setSaved(nickname()), []);

  async function save() {
    if (!name.trim() || busy) return;
    setBusy(true);
    setSaved(await registerNickname(name));
    setBusy(false);
  }

  if (saved) {
    return (
      <p className="text-body text-ashen">
        Playing as <span className="font-medium text-carbon-ink">{saved}</span>{" "}
        <button
          onClick={() => {
            setName(saved);
            setSaved(undefined);
          }}
          className="rounded px-1 underline decoration-mist underline-offset-2 transition-colors hover:text-carbon-ink"
        >
          change
        </button>
      </p>
    );
  }

  return (
    <div className="flex gap-2">
      <label htmlFor="handle" className="sr-only">
        Your leaderboard handle
      </label>
      <input
        id="handle"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && void save()}
        placeholder="Pick a handle for the leaderboard"
        maxLength={20}
        className="min-w-0 flex-1 rounded-lg border border-chalk bg-paper-white px-3.5 py-2.5 text-base text-carbon-ink outline-none transition-colors placeholder:text-pebble focus:border-ashen sm:text-body"
      />
      <button
        onClick={() => void save()}
        disabled={!name.trim() || busy}
        className="shrink-0 rounded-lg bg-carbon-ink px-4 py-2.5 text-body font-medium text-bone-parchment transition-opacity hover:opacity-90 disabled:opacity-25"
      >
        {busy ? "Saving…" : "Save"}
      </button>
    </div>
  );
}
