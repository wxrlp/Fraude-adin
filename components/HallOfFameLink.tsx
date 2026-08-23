"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const HALL_OF_FAME_WARNING_KEY = "fraude-hall-of-fame-warning-accepted";

export default function HallOfFameLink({
  children,
  className,
  ariaCurrent,
}: {
  children: React.ReactNode;
  className?: string;
  ariaCurrent?: "page";
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  function proceed() {
    try {
      localStorage.setItem(HALL_OF_FAME_WARNING_KEY, "true");
    } catch {
      // Navigation still works when storage is unavailable.
    }
    setOpen(false);
    router.push("/leaderboard/hall-of-fame");
  }

  return (
    <>
      <Link
        href="/leaderboard/hall-of-fame"
        aria-current={ariaCurrent}
        className={className}
        onClick={(event) => {
          try {
            if (localStorage.getItem(HALL_OF_FAME_WARNING_KEY) === "true") return;
          } catch {
            // Show the warning when storage cannot confirm prior acceptance.
          }
          event.preventDefault();
          setOpen(true);
        }}
      >
        {children}
      </Link>

      {open && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Go back"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-obsidian/70 backdrop-blur-sm"
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="hall-of-fame-warning-title"
            className="relative w-full max-w-[460px] rounded-2xl border border-chalk bg-paper-white p-5 shadow-2xl sm:p-6"
          >
            <h2 id="hall-of-fame-warning-title" className="display text-xl leading-tight text-carbon-ink">
              Before you continue
            </h2>
            <p className="pt-3 text-base leading-[1.6] text-graphite">
              The Hall of Fame may reveal the prompts that beat the bots. Are you sure you want to proceed?
            </p>
            <div className="grid gap-2 pt-6 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-11 rounded-lg border border-chalk px-4 text-base font-medium text-carbon-ink transition-colors hover:bg-soft-stone active:scale-[0.98]"
              >
                Go back
              </button>
              <button type="button" onClick={proceed} className="btn-solid min-h-11 active:scale-[0.98]">
                Proceed
              </button>
            </div>
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}
