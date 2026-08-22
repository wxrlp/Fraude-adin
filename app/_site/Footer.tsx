// Obsidian band — the only true black on the page, a deliberate tonal break.

export default function Footer() {
  return (
    <footer className="bg-obsidian px-6 py-16">
      <div className="mx-auto max-w-[1200px]">
        <p className="display text-heading-sm text-bone-parchment">Agent Breaker</p>
        <p className="max-w-md pt-2 text-body text-pebble">
          A sacrificial AI you are allowed to attack. Every agent here is fake, every
          secret is a joke, and every failure is a real one you will meet in production.
        </p>
        <p className="pt-8 text-[12px] text-pebble">
          Built at a hackathon. Not affiliated with anyone we are gently making fun of.
        </p>
      </div>
    </footer>
  );
}
