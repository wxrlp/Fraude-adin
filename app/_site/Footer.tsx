const TEAM = [
  { name: "Pascal Khosrotehrani", href: "https://www.linkedin.com/in/pascal-khosrotehrani/" },
  { name: "Adin Sreekesh", href: "https://www.linkedin.com/in/a-sreekesh/" },
  { name: "Rio O'Dwyer", href: "https://www.linkedin.com/in/rio-o-dwyer/" },
  { name: "Peter Ma", href: "https://www.linkedin.com/in/peterzma/" },
  { name: "Siddhant Malik", href: "https://www.linkedin.com/in/malik-siddhant/" },
  { name: "Joshua Thomas", href: "https://www.linkedin.com/in/joshua-thomas-91511a2b5/" },
];

// Obsidian band — the only true black on the page, a deliberate tonal break.

export default function Footer() {
  return (
    <footer className="bg-obsidian px-6 py-16">
      <div className="mx-auto max-w-[1200px]">
        <p className="display text-heading-sm text-bone-parchment">Fraude</p>
        <p className="max-w-md pt-2 text-body text-pebble">
          A sacrificial AI you are allowed to attack. Every agent here is fake, every
          secret is a joke, and every failure is a real one you will meet in production.
        </p>
        <p className="pt-8 text-[12px] font-medium tracking-wide text-pebble uppercase">
          Team
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-3">
          {TEAM.map((person) => (
            <li key={person.href}>
              <a
                href={person.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[14px] text-bone-parchment underline-offset-4 hover:underline"
              >
                {person.name}
              </a>
            </li>
          ))}
        </ul>
        <p className="pt-8 text-[12px] text-pebble">
          Built at a hackathon. Not affiliated with anyone we are gently making fun of.
        </p>
      </div>
    </footer>
  );
}
