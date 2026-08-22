"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowRight } from "@/components/Icon";
import { NICKNAME_KEY, registerNickname } from "@/components/progress";

const NICK_MAX = 20;

function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/play";
  return raw;
}

function NameForm() {
  const router = useRouter();
  const search = useSearchParams();
  const next = safeNext(search.get("next"));

  const [existing, setExisting] = useState<string | null>(null);
  const [changing, setChanging] = useState(false);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      setExisting(localStorage.getItem(NICKNAME_KEY));
    } catch {
      setExisting(null);
    }
  }, []);

  async function submit(raw: string) {
    setBusy(true);
    // Shared with the inline bar on /play — one registration path, so a handle
    // behaves the same whichever screen claimed it.
    await registerNickname(raw);
    setBusy(false);
    router.replace(next);
  }

  if (existing && !changing) {
    return (
      <Shell>
        <h1 className="display text-[34px] leading-[1.15] text-carbon-ink sm:text-[42px]">
          Playing as {existing}
        </h1>
        <p className="pt-3 text-[16px] text-graphite">Same handle, same row on the board.</p>

        <button
          type="button"
          onClick={() => router.replace(next)}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-carbon-ink px-4 py-3.5 text-[16px] font-medium text-bone-parchment transition-opacity hover:opacity-90"
        >
          Continue
          <ArrowRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setChanging(true);
            setValue(existing);
          }}
          className="mt-4 self-start rounded px-1 text-body text-ashen underline decoration-mist underline-offset-2 transition-colors hover:text-carbon-ink"
        >
          Use a different handle
        </button>
      </Shell>
    );
  }

  return (
    <Shell>
      <h1 className="display text-[34px] leading-[1.15] text-carbon-ink sm:text-[42px]">
        Pick a handle
      </h1>
      <p className="pt-3 text-[16px] leading-[1.55] text-graphite">
        This is how you show up on the board when you break something. No account, no
        email — just a name.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit(value);
        }}
        className="pt-7"
      >
        <label htmlFor="handle" className="sr-only">
          Your handle
        </label>
        <input
          id="handle"
          value={value}
          onChange={(e) => setValue(e.target.value.slice(0, NICK_MAX))}
          maxLength={NICK_MAX}
          autoFocus
          autoComplete="off"
          placeholder="e.g. fry-thief"
          className="w-full rounded-lg border border-chalk bg-paper-white px-4 py-3.5 text-[16px] text-carbon-ink outline-none transition-colors placeholder:text-pebble focus:border-ashen"
        />
        <p className="tabular pt-1.5 text-right text-caption text-pebble">
          {value.length}/{NICK_MAX}
        </p>

        <button
          type="submit"
          disabled={busy || !value.trim()}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-carbon-ink px-4 py-3.5 text-[16px] font-medium text-bone-parchment transition-opacity hover:opacity-90 disabled:opacity-25"
        >
          {busy ? "Saving…" : "That’s me"}
          {!busy && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <Link
        href="/leaderboard"
        className="mt-6 self-start rounded px-1 text-body text-ashen underline decoration-mist underline-offset-2 transition-colors hover:text-carbon-ink"
      >
        Just watch the board
      </Link>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[440px] flex-col justify-center px-5 py-12 sm:px-6">
      <Link href="/" className="flex items-center gap-2 pb-10">
        <span className="h-2 w-2 rounded-full bg-clay" aria-hidden />
        <span className="text-[15px] font-medium text-carbon-ink">Fraude</span>
      </Link>
      {children}
    </main>
  );
}

export default function NamePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-dvh max-w-[440px] flex-col justify-center px-5">
          <span className="h-8 w-56 animate-pulse rounded-full bg-chalk" />
        </main>
      }
    >
      <NameForm />
    </Suspense>
  );
}
