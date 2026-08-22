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
    <nav className="flex gap-1 rounded-xl border border-chalk p-1" aria-label="Learn sections">
      {SIDES.map((s) => {
        const active = pathname === s.href;
        return (
          <Link
            key={s.href}
            href={s.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-lg px-4 text-body font-medium transition-colors ${
              active
                ? "bg-carbon-ink text-[var(--background)]"
                : "text-ashen hover:bg-soft-stone hover:text-carbon-ink"
            }`}
          >
            {s.label}
          </Link>
        );
      })}
    </nav>
  );
}
