"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import HallOfFameLink from "@/components/HallOfFameLink";

const TABS = [
  { href: "/leaderboard", label: "Scores" },
  { href: "/leaderboard/hall-of-fame", label: "Hall of Fame" },
];

export default function Tabs() {
  const pathname = usePathname();
  // Two destinations, one row, half each — a segmented control rather than two
  // small text links floating at the left edge of a wide page. Also a thumb
  // target on a phone, which 3px of horizontal padding was not.
  return (
    <nav className="grid grid-cols-2 gap-1 rounded-xl border border-chalk bg-soft-stone p-1">
      {TABS.map((t) => {
        const active = pathname === t.href;
        const className = `flex min-h-11 items-center justify-center rounded-lg px-3 text-[15px] font-medium transition-colors ${
          active
            ? "bg-carbon-ink text-[var(--background)]"
            : "text-ashen hover:text-carbon-ink"
        }`;
        return t.href === "/leaderboard/hall-of-fame" ? (
          <HallOfFameLink key={t.href} className={className} ariaCurrent={active ? "page" : undefined}>
            {t.label}
          </HallOfFameLink>
        ) : (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            // One segmented-control style across the site: the selected half is
            // a white pill on the dark track. Learn's switch and the Hall of
            // Fame's filters use exactly this.
            className={className}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
