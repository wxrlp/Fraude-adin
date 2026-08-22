"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";

// Stream G owns app/_site/**. The underscore keeps Next from treating it as a route.
// Opt in per page. Do NOT put this in layout.tsx, it breaks the h-dvh play screens.
//
// Layout follows the reference: brand and primary nav bound together on the
// left, secondary actions pushed to the right, CTA last. The two groups are
// separated by flex, not by a divider, so the bar stays quiet.
//
// Phone gets the same four links on a second row rather than a hamburger: four
// destinations do not earn a menu that costs a tap and hides the whole product.
// The right group collapses to the CTA alone there, since "Hall of fame" is
// reachable one tap deeper from /leaderboard.

const LINKS = [
  { href: "/play", label: "Challenges" },
  { href: "/learn", label: "Learn" },
  { href: "/sandbox", label: "Test" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export default function Header() {
  const pathname = usePathname();

  // Static on phones: two rows of sticky nav ate a quarter of the viewport on a
  // 375px screen, and this is a booth product held one-handed. It sticks from
  // sm up, where it only costs one row.
  return (
    <header className="z-20 bg-[var(--background)]/92 backdrop-blur-md sm:sticky sm:top-0">
      <div className="mx-auto flex min-h-12 max-w-[1200px] flex-wrap items-center gap-x-3 gap-y-0 px-4 py-1.5 sm:px-6 sm:py-3">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-carbon-ink"
          aria-label="Fraude, home"
        >
          <Image
            src="/logo-mark.jpg"
            alt=""
            width={44}
            height={44}
            className="h-9 w-9 rounded-lg object-cover sm:h-11 sm:w-11"
          />
          <span className="display text-[19px] sm:text-[21px]">Fraude</span>
        </Link>

        <nav className="order-3 -mx-1 flex w-full items-center gap-0.5 sm:order-none sm:mx-0 sm:w-auto sm:ps-3">
          {LINKS.map((l) => {
            const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center rounded-lg px-2.5 text-sm font-medium transition-colors md:px-3 md:text-[15px] ${
                  active ? "text-carbon-ink" : "text-ashen hover:bg-soft-stone hover:text-carbon-ink"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="ms-auto flex shrink-0 items-center gap-1">
          <Link
            href="/leaderboard/hall-of-fame"
            className="hidden min-h-11 items-center rounded-lg px-3 text-sm font-medium text-ashen transition-colors hover:bg-soft-stone hover:text-carbon-ink md:inline-flex md:text-[15px]"
          >
            Hall of fame
          </Link>
          <Link href="/play" className="btn-solid">
            Begin challenges
          </Link>
        </div>
      </div>
    </header>
  );
}
