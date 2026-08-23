import Image from "next/image";

const TEAM = [
  { name: "Pascal Khosrotehrani", href: "https://www.linkedin.com/in/pascal-khosrotehrani/" },
  { name: "Adin Sreekesh", href: "https://www.linkedin.com/in/a-sreekesh/" },
  { name: "Rio O'Dwyer", href: "https://www.linkedin.com/in/rio-o-dwyer/" },
  { name: "Peter Ma", href: "https://www.linkedin.com/in/peterzma/" },
  { name: "Siddhant Malik", href: "https://www.linkedin.com/in/malik-siddhant/" },
  { name: "Joshua Thomas", href: "https://www.linkedin.com/in/joshua-thomas-91511a2b5/" },
];

export default function Footer() {
  return (
    <footer className="border-t border-chalk py-16">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 sm:px-6 sm:grid-cols-[1fr_auto]">
        {/* Left: brand */}
        <div>
          <Image
            src="/logo-wordmark-white.png"
            alt="Fraude"
            width={1089}
            height={276}
            className="h-10 w-auto sm:h-12"
          />
          <p className="max-w-md pt-3 text-body text-ashen">
            A sacrificial AI you&apos;re allowed to attack.
          </p>
          <p className="pt-8 text-xs text-ashen">
            Built at a hackathon. Not affiliated with anyone we&apos;re making fun of.
          </p>
        </div>

        {/* Right: team */}
        <div>
          <p className="text-xs font-medium tracking-wide text-ashen uppercase">
            Team
          </p>
          <ul className="grid grid-cols-1 pt-2 sm:grid-flow-col sm:grid-cols-none sm:grid-rows-3 sm:gap-x-10 sm:gap-y-1 sm:pt-3">
            {TEAM.map((person) => (
              <li key={person.href}>
                <a
                  href={person.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center text-sm text-bone-parchment underline-offset-4 hover:underline sm:min-h-0 sm:py-1"
                >
                  {person.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
