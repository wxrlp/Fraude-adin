"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// Stream G owns app/_site/**. The underscore keeps Next from treating it as a route.
// Opt in per page. Do NOT put this in layout.tsx, it breaks the h-dvh play screens.
//
// Desktop: brand and nav on the left, CTA last. Phone: one bar with a
// hamburger. Five destinations plus a CTA cannot share a 375px row, and the
// second row they used to wrap onto ate a quarter of the viewport on every
// scroll.

// Hall of Fame is deliberately absent. It and the Scores board are two halves
// of one destination and the page already carries a switch between them, so
// listing both here meant two navigation systems for the same pair — and the
// header link and the in-page tab disagreed about which was "current". One
// entry point, one switch. Both keep their own URL, because a winning prompt
// is the most shareable thing on the site and a tab state cannot be linked to.
const LINKS = [
  { href: "/play", label: "Challenges" },
  { href: "/learn", label: "Learn" },
  { href: "/sandbox", label: "Test" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Route change closes it, and an open menu must not leave the page scrolling
  // underneath.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // The special case for /leaderboard existed to stop it lighting up while you
  // were on the Hall of Fame, back when both had their own entry. Now that
  // Leaderboard is the single entry for the pair, it should light up for both.
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-30 bg-[var(--background)]/92 backdrop-blur-md">
      <div className="mx-auto flex min-h-14 max-w-[1200px] items-center gap-x-3 px-5 py-2 sm:px-6 sm:py-3">
        <Link
          href="/"
          className="flex min-h-11 shrink-0 items-center gap-2 text-carbon-ink -mt-1"
          aria-label="Fraude, home"
        >
          <Image
            src="/logo-mark.jpg"
            alt=""
            width={44}
            height={44}
            className="h-10 w-10 rounded-lg object-cover sm:h-11 sm:w-11"
          />
          <span className="display text-[18px] leading-none sm:text-[20px]">Fraude</span>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex md:ps-3">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center rounded-lg px-2.5 text-sm font-medium transition-colors md:px-3 md:text-[15px] ${
                isActive(l.href)
                  ? "text-carbon-ink"
                  : "text-ashen hover:bg-soft-stone hover:text-carbon-ink"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex shrink-0 items-center gap-1">
          <Link href="/play" className="btn-solid hidden md:inline-flex">
            Begin challenges
          </Link>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid h-11 w-11 place-items-center rounded-lg text-carbon-ink transition-colors hover:bg-soft-stone md:hidden"
          >
            <span className="relative block h-4 w-5">
              <span
                className={`absolute inset-x-0 top-0 h-0.5 rounded bg-current transition-transform duration-200 ${
                  open ? "translate-y-[7px] rotate-45" : ""
                }`}
              />
              <span
                className={`absolute inset-x-0 top-[7px] h-0.5 rounded bg-current transition-opacity duration-200 ${
                  open ? "opacity-0" : ""
                }`}
              />
              <span
                className={`absolute inset-x-0 top-[14px] h-0.5 rounded bg-current transition-transform duration-200 ${
                  open ? "-translate-y-[7px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <>
          {/* Tap anywhere on the page to dismiss. */}
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-x-0 top-full h-dvh bg-obsidian/60 md:hidden"
          />
        <div
          id="site-menu"
          /* Absolute, not fixed: the bar's own backdrop-filter makes it a
             containing block, so a fixed panel resolves against the header
             rather than the viewport and collapses to nothing. */
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-b border-chalk bg-[var(--background)] pt-2 pb-6 md:hidden"
        >
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-6">
          <nav className="flex flex-col">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`flex min-h-14 items-center border-b border-chalk text-lg font-medium transition-colors ${
                  isActive(l.href) ? "text-carbon-ink" : "text-ashen"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <Link href="/play" className="btn-solid mt-6 w-full">
            Begin challenges
          </Link>
          </div>
        </div>
        </>
      )}
    </header>
  );
}
