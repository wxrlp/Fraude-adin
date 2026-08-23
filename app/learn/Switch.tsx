"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Attacks and defences are two halves of one lesson, so switching between them
// is a control in the page header rather than a link buried at the bottom.
const SIDES = [
  { href: "/learn", label: "Attacks" },
  { href: "/learn/defenders", label: "Defences" },
];

export default function Switch() {
  const pathname = usePathname();
  return (
    // Same segmented control as the Leaderboard's tabs, in the same slot: full
    // width under the subtitle on a phone, inline beside the title from sm up.
    // It used to float at whatever width its labels happened to need.
    <nav
      className="grid grid-cols-2 gap-1 rounded-xl border border-chalk bg-soft-stone p-1 sm:flex"
      aria-label="Learn sections"
    >
      {SIDES.map((s) => {
        const active = pathname === s.href;
        return (
          <Link
            key={s.href}
            href={s.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 items-center justify-center rounded-lg px-4 text-[15px] font-medium transition-colors ${
              active
                ? "bg-carbon-ink text-[var(--background)]"
                : "text-ashen hover:text-carbon-ink"
            }`}
          >
            {s.label}
          </Link>
        );
      })}
    </nav>
  );
}
