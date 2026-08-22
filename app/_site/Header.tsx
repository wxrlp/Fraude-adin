import Link from "next/link";

// Stream G owns app/_site/**. The underscore keeps Next from treating it as a route.
// Opt in per page — do NOT put this in layout.tsx, it breaks the h-dvh play screens.

const LINKS = [
  { href: "/play", label: "Play" },
  { href: "/learn", label: "Learn" },
  { href: "/sandbox", label: "Sandbox" },
  { href: "/leaderboard", label: "Board" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--background)]/95 backdrop-blur-sm">
      <div className="mx-auto flex min-h-12 max-w-[1200px] items-center justify-between gap-3 px-4 py-2 sm:px-6 sm:py-4">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-clay" aria-hidden />
          <span className="text-[15px] font-medium text-carbon-ink">Agent Breaker</span>
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-0.5">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="inline-flex min-h-11 items-center rounded-lg px-2.5 text-sm font-medium text-graphite md:px-3 md:text-[15px]"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
