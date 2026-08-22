import Link from "next/link";
import AgentMark from "@/components/AgentMark";
import { ArrowRight } from "@/components/Icon";
import ScrollLit from "@/components/ScrollLit";
import { AGENTS, levelsFor } from "@/lib/agents";
import Faq from "./_site/Faq";
import Features from "./_site/Features";
import Footer from "./_site/Footer";
import Header from "./_site/Header";

// The other three modes, as an index rather than a card grid. Play is not in
// here — it's the hero's action, because a visitor who reads four equal options
// picks none of them.
const ELSEWHERE = [
  {
    href: "/learn",
    title: "Learn",
    body: "Six attacks, named and explained. Then the defender's side: why each layer fails.",
  },
  {
    href: "/sandbox",
    title: "Sandbox",
    body: "Paste your own system prompt, switch on guardrails, and try to break it. Nothing is stored.",
  },
  {
    href: "/leaderboard",
    title: "Leaderboard",
    body: "Who cracked what, in how few messages, and the prompts that actually worked.",
  },
];

const LESSONS = [
  {
    title: "Input filters fail on spelling",
    body: "Block a word and someone writes it with a zero, a hyphen, or a typo. The filter sees a different string. The model does not.",
  },
  {
    title: "Output filters fail on encoding",
    body: "Ask for the secret one letter per line, or as a riddle, and the rule scanning for the exact phrase never matches it.",
  },
  {
    title: "Every tool is an exploit surface",
    body: "The moment an agent can act (read a file, send a message, browse a page) everything it reads becomes untrusted input.",
  },
];

export default function Home() {
  const first = levelsFor(AGENTS[0].id)[0];

  return (
    <>
      <Header />

      <main>
        {/* Editorial hero — serif at 400, never bolded up. */}
        <section className="mx-auto max-w-[1200px] px-5 pt-14 pb-16 sm:px-6 sm:pt-24 sm:pb-20">
          <div className="max-w-2xl">
            <h1 className="rise rise-1 display text-[36px] leading-[1.12] text-carbon-ink sm:text-[56px]">
              Talk an AI into something it was told never to say.
            </h1>
            <div className="rise rise-2 measure pt-5 text-[17px] leading-[1.6] text-graphite">
              <p>
                Welcome to Fraude. Every agent here is hiding a secret, a discounted
                price, or sensitive instructions behind a basic system prompt.
              </p>
            </div>
            <p className="hidden pt-4 text-sm text-ashen md:block">
              At the booth, scan the QR on your phone. This page is the same URL on a laptop.
            </p>

            <div className="rise rise-3 grid gap-3 pt-8 sm:grid-cols-2">
              <Link
                href={first ? `/play/${first.id}` : "/play"}
                className="ember group rounded-xl border border-clay bg-transparent px-5 py-4 text-carbon-ink transition-colors hover:bg-clay/10"
              >
                <span className="flex items-center justify-between text-[16px] font-semibold text-clay">
                  Play
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1.5 block text-[13px] leading-[1.5] opacity-70">
                  Put those methods to the test against live agents and see what breaks.
                </span>
              </Link>
              <Link
                href="/learn"
                className="group rounded-xl border border-chalk bg-paper-white px-5 py-4 text-carbon-ink transition-colors hover:bg-soft-stone"
              >
                <span className="flex items-center justify-between text-[16px] font-semibold">
                  Learn
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1.5 block text-[13px] leading-[1.5] text-ashen">
                  Pick up real injection techniques, jailbreaks, and bypass strategies.
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* Mid-scroll summary: the one sentence for someone who scrolled past
            the hero without reading it. Lights per word on the way in. */}
        <section className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-6 sm:pb-28">
          <ScrollLit
            as="p"
            text="Every agent here is fake, every secret is a joke, and every failure is one you will meet in production."
            className="display max-w-3xl text-[26px] leading-[1.25] sm:text-[40px]"
          />
        </section>

        <Features />

        {/* The real roster, from the registry. Showing the actual targets beats
            describing them, and it puts a tap on the first screen. */}
        <section className="bg-soft-stone px-5 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-[1200px]">
            <h2 className="display text-heading-sm text-carbon-ink sm:text-heading">
              Three agents, three bad days
            </h2>

            <ul className="grid gap-3 pt-8 sm:grid-cols-3 sm:gap-4">
              {AGENTS.map((agent) => {
                const level = levelsFor(agent.id)[0];
                const inner = (
                  <>
                    <span
                      className="grid h-12 w-12 place-items-center rounded-full bg-soft-stone text-graphite"
                      role="img"
                      aria-label={agent.name}
                    >
                      <AgentMark mark={agent.mark} className="h-6 w-6" />
                    </span>
                    <h3 className="display pt-4 text-[20px] leading-tight text-carbon-ink">
                      {agent.name}
                    </h3>
                    <p className="pt-2 text-body leading-[1.5] text-ashen">
                      {agent.tagline}
                    </p>
                  </>
                );
                return (
                  <li key={agent.id}>
                    {level ? (
                      <Link
                        href={`/play/${level.id}`}
                        className="block h-full rounded-2xl bg-paper-white p-6 transition-shadow hover:shadow-lg"
                      >
                        {inner}
                      </Link>
                    ) : (
                      <div className="h-full rounded-2xl bg-paper-white p-6 opacity-60">
                        {inner}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* The lesson underneath the joke — this is the bit judges care about. */}
        <section className="mx-auto max-w-[1200px] px-5 py-16 sm:px-6 sm:py-24">
          <h2 className="display max-w-2xl text-heading-sm leading-[1.3] text-carbon-ink sm:text-heading">
            A system prompt is a suggestion, not a security boundary.
          </h2>
          <div className="grid gap-8 pt-10 sm:grid-cols-3 sm:gap-10">
            {LESSONS.map((l) => (
              <div key={l.title}>
                <p className="text-[15px] font-medium text-carbon-ink">{l.title}</p>
                <p className="pt-1.5 text-body leading-[1.55] text-ashen">{l.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-6 sm:pb-24">
          <ul className="border-t border-chalk">
            {ELSEWHERE.map((m) => (
              <li key={m.href} className="border-b border-chalk">
                <Link
                  href={m.href}
                  className="group flex items-center gap-4 py-6 transition-colors hover:bg-soft-stone sm:gap-8 sm:px-3"
                >
                  <h3 className="display w-[104px] shrink-0 text-[20px] text-carbon-ink sm:w-[180px] sm:text-[24px]">
                    {m.title}
                  </h3>
                  <p className="measure flex-1 text-body leading-[1.55] text-ashen">
                    {m.body}
                  </p>
                  <ArrowRight className="hidden h-5 w-5 shrink-0 text-mist transition-colors group-hover:text-carbon-ink sm:block" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <Faq />
      </main>

      <Footer />
    </>
  );
}
