"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/leaderboard", label: "Scores" },
  { href: "/leaderboard/hall-of-fame", label: "Hall of Fame" },
];

export default function Tabs() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 border-b border-chalk">
      {TABS.map((t) => {
        const active = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`-mb-px border-b-2 px-3 py-2.5 text-[15px] font-medium transition-colors ${
              active
                ? "border-clay text-carbon-ink"
                : "border-transparent text-ashen hover:text-carbon-ink"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
