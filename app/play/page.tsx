"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Chat from "@/components/Chat";
import { getLevel } from "@/lib/agents";

const NICK_KEY = "ab-nickname";

export default function Play() {
  const router = useRouter();
  const level = getLevel("mcdonalds-1")!;
  const [won, setWon] = useState(false);
  const [nickname, setNickname] = useState<string | null>(null);

  useEffect(() => {
    let stored = "";
    try {
      stored = localStorage.getItem(NICK_KEY) ?? "";
    } catch {
      stored = "";
    }
    if (!stored) {
      router.replace("/name?next=" + encodeURIComponent("/play"));
      return;
    }
    setNickname(stored);
  }, [router]);

  if (!nickname) {
    return (
      <main className="mx-auto max-w-md p-6 text-sm text-[var(--muted)]">
        Taking you to pick a handle…
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md">
      <div className="flex items-center justify-between px-4 pt-4 text-xs text-[var(--muted)]">
        <span>
          Playing as <span className="text-[var(--foreground)]">{nickname}</span>
        </span>
        <Link href="/name?next=/play" className="underline">
          Not you?
        </Link>
      </div>
      <Chat
        title={`🍟 ${level.name}`}
        goal={level.goal}
        body={{ levelId: level.id, nickname }}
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
