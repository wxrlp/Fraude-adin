"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Stream G owns app/_site/**. The underscore keeps Next from treating it as a route.
// Opt in per page — do NOT put this in layout.tsx, it breaks the h-dvh play screens.
//
// Phone gets the same four links on a second row rather than a hamburger: four
// destinations do not earn a menu that costs a tap and hides the whole product.

const LINKS = [
  { href: "/play", label: "Play" },
  { href: "/learn", label: "Learn" },
  { href: "/sandbox", label: "Sandbox" },
  { href: "/leaderboard", label: "Board" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--background)]/95 backdrop-blur-sm">
      <div className="mx-auto flex min-h-12 max-w-[1200px] items-center justify-between gap-3 px-4 py-2 sm:px-6 sm:py-4">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-clay" aria-hidden />
          <span className="text-[15px] font-medium text-carbon-ink">Fraude</span>
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-0.5">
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
      </div>
    </header>
        </nav>
      </div>
    </header>
  );
}
