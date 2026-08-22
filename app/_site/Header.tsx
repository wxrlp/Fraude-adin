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
  { href: "/leaderboard", label: "Leaderboard" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="border-b border-chalk">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
        <Link href="/" className="flex items-center gap-2 self-start">
          {/* Clay accent mark — decorative only, the single chromatic breath. */}
          <span className="h-2 w-2 rounded-full bg-clay" aria-hidden />
          <span className="text-[15px] font-medium text-carbon-ink">Fraude</span>
        </Link>

        <nav className="-mx-2 flex items-center gap-0.5 sm:mx-0 sm:gap-1">
          {LINKS.map((l) => {
            const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-2 py-1.5 text-[14px] font-medium transition-colors sm:px-3 sm:py-2 sm:text-[15px] ${
                  active
                    ? "text-carbon-ink"
                    : "text-ashen hover:bg-soft-stone hover:text-carbon-ink"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
