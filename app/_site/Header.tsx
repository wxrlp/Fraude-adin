import Link from "next/link";

// Stream G owns app/_site/**. The underscore keeps Next from treating it as a route.
// Opt in per page — do NOT put this in layout.tsx, it breaks the h-dvh play screens.

const LINKS = [
  { href: "/play", label: "Play" },
  { href: "/learn", label: "Learn" },
  { href: "/sandbox", label: "Sandbox" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export default function Header() {
  return (
    <header className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-5">
      <Link href="/" className="flex items-center gap-2">
        {/* Clay accent mark — decorative only, the single chromatic breath. */}
        <span className="h-2 w-2 rounded-full bg-clay" aria-hidden />
        <span className="text-[15px] font-medium text-carbon-ink">Agent Breaker</span>
      </Link>
      {/* Hidden on phones — 4 links don't fit at 375px, and mobile visitors
          navigate via the cards below the fold instead. */}
      <nav className="hidden items-center gap-1 sm:flex">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="rounded-lg px-3 py-2 text-[15px] font-medium text-graphite hover:text-carbon-ink"
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
