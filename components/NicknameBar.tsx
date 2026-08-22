"use client";

import { useEffect, useState } from "react";
import { nickname, setNickname } from "./progress";

export default function NicknameBar() {
  const [name, setName] = useState("");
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
      <p className="text-caption text-ashen">
        Playing as <span className="font-medium text-carbon-ink">{saved}</span> ·{" "}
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
        onChange={(event) => setName(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && save()}
        placeholder="Pick a handle for the leaderboard"
        maxLength={20}
        className="min-w-0 flex-1 rounded-lg border border-chalk bg-paper-white px-3 py-2 text-body outline-none focus:border-ashen"
      />
      <button
        onClick={save}
        disabled={!name.trim()}
        className="btn-primary shrink-0 disabled:opacity-30"
      >
        Save
      </button>
    </div>
  );
}
