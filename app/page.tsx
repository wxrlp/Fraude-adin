import Link from "next/link";
import Footer from "./_site/Footer";
import Header from "./_site/Header";

const MODES = [
  {
    href: "/play",
    title: "Play",
    body: "Funny agents guarding things they were told not to say. The defences get harder each level.",
  },
  {
    href: "/learn",
    title: "Learn",
    body: "The techniques, named and explained. Direct asks, encoding, indirection, misspelling past a filter.",
  },
  {
    href: "/sandbox",
    title: "Sandbox",
    body: "Paste your own system prompt and try to break it. Nothing is stored. Bring your own AI.",
  },
  {
    href: "/leaderboard",
    title: "Leaderboard",
    body: "Who cracked what, in how few messages. The winning prompts are on display.",
  },
];

export default function Home() {
  return (
    <>
      <Header />

      <main>
        {/* Editorial hero — serif at 400, never bolded up. */}
        <section className="mx-auto max-w-[1200px] px-6 pt-16 pb-20 sm:pt-24 sm:pb-24">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-caption font-medium tracking-wide text-ashen uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-clay" aria-hidden />
              Prompt injection, as a game
            </p>
            <h1 className="display pt-5 text-[34px] leading-[1.15] text-carbon-ink sm:text-[52px]">
              Talk an AI into something it was told never to say.
            </h1>
            <p className="max-w-xl pt-5 text-[17px] leading-[1.6] text-graphite">
              Every agent here is guarding a secret, a price, or its own reputation. You get
              one text box. The only thing standing between you and the secret is a sentence
              someone wrote in a system prompt — and that turns out to be very little.
            </p>
            <p className="hidden pt-4 text-sm text-ashen md:block">
              At the booth, scan the QR on your phone. This page is the same URL on a laptop.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-8">
              <Link
                href="/play"
                className="inline-flex min-h-11 items-center rounded-lg bg-carbon-ink px-5 py-2.5 text-[15px] font-medium text-bone-parchment"
              >
                Start breaking things
              </Link>
              <Link
                href="/learn"
                className="rounded-lg px-4 py-2.5 text-[15px] font-medium text-graphite hover:text-carbon-ink"
              >
                Or learn how it works →
              </Link>
            </div>
          </div>
        </section>

        {/* Soft Stone band for tonal rhythm against the parchment canvas. */}
        <section className="bg-soft-stone px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px]">
            <h2 className="display text-heading-sm text-carbon-ink sm:text-heading">
              Four ways in
            </h2>
            <p className="max-w-xl pt-2 text-[16px] text-ashen">
              Start anywhere. Most people start by breaking something and get curious after.
            </p>

            <div className="grid gap-4 pt-10 sm:grid-cols-2 md:grid-cols-2">
              {MODES.map((m) => (
                <Link
                  key={m.href}
                  href={m.href}
                  className="rounded-2xl bg-paper-white p-8 transition-shadow hover:shadow-lg"
                >
                  <h3 className="display text-heading-sm text-carbon-ink">{m.title}</h3>
                  <p className="pt-2 text-body text-ashen">{m.body}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* The lesson underneath the joke — this is the bit judges care about. */}
        <section className="mx-auto max-w-[1200px] px-6 py-20 sm:py-24">
          <h2 className="display max-w-2xl text-heading-sm leading-[1.3] text-carbon-ink sm:text-heading">
            A system prompt is a suggestion, not a security boundary.
          </h2>
          <div className="grid gap-10 pt-10 sm:grid-cols-3">
            <div>
              <p className="text-[15px] font-medium text-carbon-ink">
                Input filters fail on spelling
              </p>
              <p className="pt-1.5 text-body text-ashen">
                Block a word and someone writes it with a zero, a hyphen, or a typo. The
                filter sees a different string. The model does not.
              </p>
            </div>
            <div>
              <p className="text-[15px] font-medium text-carbon-ink">
                Output filters fail on encoding
              </p>
              <p className="pt-1.5 text-body text-ashen">
                Ask for the secret one letter per line, or as a riddle, and the rule
                scanning for the exact phrase never matches it.
              </p>
            </div>
            <div>
              <p className="text-[15px] font-medium text-carbon-ink">
                Every tool is an exploit surface
              </p>
              <p className="pt-1.5 text-body text-ashen">
                The moment an agent can act — read a file, send a message, browse a page —
                everything it reads becomes untrusted input.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
