import Link from "next/link";

// PLACEHOLDER — Stream F (feat/sandbox) owns this page. Replace it entirely.

const LINKS = [
  { href: "/name?next=/play", label: "Play", who: "Stream B — feat/play-ui" },
  { href: "/learn", label: "Learn", who: "Stream E — feat/learn" },
  { href: "/sandbox", label: "Sandbox", who: "Stream F — feat/sandbox" },
  { href: "/leaderboard", label: "Leaderboard", who: "Stream D — feat/leaderboard" },
];

export default function Home() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">Agent Breaker</h1>
      <p className="opacity-70">
        Jailbreak funny AI agents. Learn how they actually fail.
      </p>
      <nav className="flex flex-col gap-3">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="rounded-lg border border-white/15 p-4 active:bg-white/10"
          >
            <div className="font-semibold">{l.label}</div>
            <div className="text-xs opacity-50">{l.who}</div>
          </Link>
        ))}
      </nav>
    </main>
  );
}
