"use client";

import { useEffect, useState } from "react";
import { nickname, registerNickname } from "./progress";
import { NICK_MAX } from "@/lib/nickname";

export default function NicknameBar() {
  const [name, setName] = useState("");
  const [saved, setSaved] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => setSaved(nickname()), []);

  // Was calling setNickname() directly, which skipped registration AND the
  // blocklist — the same handle behaved differently depending on which screen
  // claimed it. One path now, same as /name.
  async function save() {
    if (!name.trim() || busy) return;
    setBusy(true);
    setError(null);
    const result = await registerNickname(name);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSaved(result.name);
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
    <div>
      <div className="flex gap-2">
        <input
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
          onKeyDown={(event) => event.key === "Enter" && void save()}
          placeholder="Pick a handle for the leaderboard"
          maxLength={NICK_MAX}
          aria-invalid={Boolean(error)}
          className={`min-w-0 flex-1 rounded-lg border bg-paper-white px-3 py-2 text-body outline-none focus:border-ashen ${
            error ? "border-clay" : "border-chalk"
          }`}
        />
        <button
          onClick={() => void save()}
          disabled={!name.trim() || busy}
          className="btn-primary shrink-0 disabled:opacity-30"
        >
          Save
        </button>
      </div>
      {error && (
        <p role="alert" className="pt-1.5 text-caption text-clay">
          {error}
        </p>
      )}
    </div>
  );
}
