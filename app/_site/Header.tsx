"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import HallOfFameLink from "@/components/HallOfFameLink";

// Stream G owns app/_site/**. The underscore keeps Next from treating it as a route.
// Opt in per page. Do NOT put this in layout.tsx, it breaks the h-dvh play screens.
//
// Desktop: brand and nav on the left, CTA last. Phone: one bar with a
// hamburger. Five destinations plus a CTA cannot share a 375px row, and the
// second row they used to wrap onto ate a quarter of the viewport on every
// scroll.

// Hall of Fame earns its own entry: it is the best thing on the site to walk
// into cold, and burying it one click inside the Scores board hid it from
// exactly the people who would enjoy it most. It doubles up with the in-page
// switch, which is fine — that switch is for moving between the two once you
// are there, this is for finding it in the first place.
const LINKS = [
  { href: "/play", label: "Challenges" },
  { href: "/learn", label: "Learn" },
  { href: "/sandbox", label: "Test" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/leaderboard/hall-of-fame", label: "Hall of Fame" },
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

  // /leaderboard is exact-match only. Without that it would also light up on
  // /leaderboard/hall-of-fame, which has its own entry, and two links in the
  // bar would claim to be the current page at once.
  const isActive = (href: string) =>
    href === "/leaderboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-30 bg-[var(--background)]/92 backdrop-blur-md">
      <div className="mx-auto flex min-h-14 max-w-[1200px] items-center gap-x-3 px-5 py-2 sm:px-6 sm:py-3">
        <Link
          href="/"
          className="flex min-h-11 shrink-0 items-center gap-3 text-carbon-ink -mt-1"
          aria-label="Fraude, home"
        >
          <Image
            src="/logo-mark.png"
            alt=""
            width={56}
            height={56}
            priority
            className="h-9 w-9 rounded-lg object-cover sm:h-10 sm:w-10"
          />
          <Image
            src="/logo-wordmark-white.png"
            alt="Fraude"
            width={1089}
            height={276}
            priority
            // Optical alignment: wordmark aspect is ~4:1 but the glyphs sit
            // slightly high, so match roughly a third of the mark's height,
            // not half, and nudge down 1px so baselines land together.
            className="h-4 w-auto translate-y-[1px] sm:h-5"
          />
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex md:ps-3">
          {LINKS.map((l) => {
            const className = `inline-flex min-h-11 shrink-0 items-center rounded-lg px-2.5 text-sm font-medium transition-colors md:px-3 md:text-[15px] ${
                isActive(l.href)
                  ? "text-carbon-ink"
                  : "text-ashen hover:bg-soft-stone hover:text-carbon-ink"
              }`;
            return l.href === "/leaderboard/hall-of-fame" ? (
              <HallOfFameLink key={l.href} className={className} ariaCurrent={isActive(l.href) ? "page" : undefined}>{l.label}</HallOfFameLink>
            ) : (
              <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined} className={className}>{l.label}</Link>
            );
          })}
        </nav>

        <div className="ms-auto flex shrink-0 items-center gap-1">
          <Link href="/play" className="btn-solid hidden md:inline-flex">
            Start challenges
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
          /* Same translucency and blur as the bar above it. The panel used to
             be fully opaque while the bar is 92% with a blur, so once the page
             was scrolled the two read as different surfaces and the join
             between them looked like a gap.
             No top padding either: that 8px sat above the first row, which
             carries its rule on the bottom, so it read as a void rather than
             as spacing.
             80dvh rather than 100dvh minus a hardcoded 3.5rem, which assumed a
             56px bar that is actually 60px and let the panel run past the
             bottom of the screen. */
          className="absolute inset-x-0 top-full max-h-[80dvh] overflow-y-auto border-b border-chalk bg-[var(--background)]/92 pb-6 backdrop-blur-md md:hidden"
        >
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-6">
          <nav className="flex flex-col">
            {LINKS.map((l) => {
              const className = `flex min-h-14 items-center border-b border-chalk text-lg font-medium transition-colors ${
                  isActive(l.href) ? "text-carbon-ink" : "text-ashen"
                }`;
              return l.href === "/leaderboard/hall-of-fame" ? (
                <HallOfFameLink key={l.href} className={className} ariaCurrent={isActive(l.href) ? "page" : undefined}>{l.label}</HallOfFameLink>
              ) : (
                <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined} className={className}>{l.label}</Link>
              );
            })}
          </nav>
          <Link href="/play" className="btn-solid mt-6 w-full">
            Start challenges
          </Link>
          </div>
        </div>
        </>
      )}
    </header>
  );
}
