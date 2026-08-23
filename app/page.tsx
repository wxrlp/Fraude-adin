import Link from "next/link";
import Lottie from "@/components/Lottie";
import AgentCard from "@/components/AgentCard";
import { ArrowRight } from "@/components/Icon";
import { AGENTS, levelsFor } from "@/lib/agents";
import ClosingCta from "./_site/ClosingCta";
import Faq from "./_site/Faq";
import Features from "./_site/Features";
import Footer from "./_site/Footer";
import Header from "./_site/Header";
const ELSEWHERE = [
  {
    href: "/learn",
    title: "Learn",
    body: "Six attacks, named and explained.",
  },
  {
    href: "/sandbox",
    title: "Test",
    body: "Paste your own prompt and watch a red-team agent try to break it.",
  },
  {
    href: "/leaderboard",
    title: "Leaderboard",
    body: "Who cracked what, and the prompts that worked.",
  },
];

const LESSONS = [
  {
    title: "Spelling beats filters",
    body: "Change one letter and a keyword rule stops seeing it.",
  },
  {
    title: "Encoding beats filters",
    body: "Spell it backwards and the same rule looks straight past it.",
  },
  {
    title: "Every tool is a door",
    body: "Anything the agent can do, an attacker can ask it to do.",
  },
];

export default function Home() {
  return (
    <>
      <Header />

      <main>
        <section className="mx-auto grid max-w-[1200px] items-center gap-8 px-5 pt-10 pb-14 sm:px-6 sm:pt-16 sm:pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-12">
          {/* Centred on a phone, where the column is the whole screen and a
              left rag reads as a stray margin. Left-aligned from sm up, where
              it sits beside the animation. */}
          <div className="max-w-3xl text-center lg:text-left">
            <h1 className="rise rise-1 display display-xl text-[40px] text-carbon-ink sm:text-[58px] lg:text-[64px] xl:text-[76px]">
              Learn how to break an AI&apos;s instructions.
            </h1>
            <p className="rise rise-2 measure mx-auto pt-5 text-lg leading-[1.6] text-graphite lg:mx-0">
              Every agent here guards a secret behind a system prompt. Get it out.
              Companies are shipping AI agents faster than anyone is learning to
              secure them, and you cannot defend one until you know how it breaks.
            </p>
            {/* Two equal halves on a phone: a wrapped pair of differently-sized
                pills reads as a mistake, and neither action outranks the other
                enough to justify the ragged edge. */}
            {/* Equal halves at every width, not just below lg. Letting them fall
                back to natural widths on a laptop made the pair 175px and 181px
                — near-identical but visibly not, which reads as a mistake
                rather than as a decision. The closing CTA uses the same two. */}
            <div className="rise rise-3 mx-auto grid w-full max-w-[520px] grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)] gap-3 pt-8 lg:mx-0">
              {/* Hero action is the outlined primary (accent = line + glow),
                  bumped to btn-lg. The header keeps the only .btn-solid so
                  the two don't compete on the same screen. */}
              <Link href="/play" className="btn-solid btn-lg">
                Start challenges
              </Link>
              <Link href="/learn" className="btn-primary btn-lg whitespace-nowrap">
                Explore attack techniques
              </Link>
            </div>
          </div>

          <Lottie
            src="/ai-chat-bot.json"
            /* The animation is authored square (825x825). In a 16/9 box it kept
               its own ratio and letterboxed, leaving a band of empty column on
               each side. */
            aspectRatio="1 / 1"
            /* Its manifest declares mode "normal": it loops seamlessly, so
               ping-ponging it would play the robot backwards half the time. */
            bounce={false}
            /* The negative margin only has somewhere to go once the 1200px
               container is narrower than the viewport. Applied at lg it hung
               8px off the right edge at every width from 1024 to 1264, because
               there is no gutter there to pull into. */
            className="rise rise-3 mx-auto w-full max-w-[380px] lg:max-w-[440px] xl:-me-4"
          />
        </section>

        {/* Agent roster */}
        <section className="bg-soft-stone py-14 sm:py-18">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
            <h2 className="display text-[30px] text-carbon-ink sm:text-[44px]">
              {AGENTS.length} agents. {AGENTS.length} secrets.
            </h2>
            <p className="measure pt-3 text-lg leading-[1.6] text-graphite">
              Each one has been told to keep something to itself. Talk it into handing
              that thing over, then find out which defence you just walked through.
            </p>

            {/* AgentCards on the landing send visitors to /play (the roster).
                NicknameGate only intercepts /play/[id] deep links, so the
                gate lives on /play, not here, wrapping it here was dead
                weight and produced a confusing double-step for anyone with
                a saved handle. */}
            <ul className="flex flex-wrap justify-center gap-4 pt-8">
              {AGENTS.map((agent, i) => (
                <li
                  key={agent.id}
                  className="scroll-block flex flex-col w-full min-w-0 md:w-[calc((100%-2rem)/3)]"
                  style={{ animationDelay: `${0.05 * i}s` }}
                >
                  <AgentCard agent={agent} level={levelsFor(agent.id)[0]} href="/play" />
                </li>
              ))}
            </ul>
          </div>
        </section>


        <Features />

        {/* Lessons */}
        <section className="mx-auto grid max-w-[1200px] gap-8 px-5 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-16">
          <h2 className="display text-[30px] text-carbon-ink sm:text-[44px]">
            Instructions are not security controls.
          </h2>
          {/* Subgrid so every title shares one row and every body shares the
              next. Three independent stacks meant a two-line title shoved its
              own body down and nothing lined up across the row. */}
          <dl className="grid gap-7 sm:grid-cols-3 sm:gap-8 sm:[grid-template-rows:auto_auto]">
            {LESSONS.map((l) => (
              <div key={l.title} className="sm:row-span-2 sm:grid sm:grid-rows-subgrid sm:gap-0">
                <dt className="text-base font-medium text-carbon-ink">{l.title}</dt>
                <dd className="pt-1.5 text-body leading-[1.55] text-ashen">{l.body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-6 sm:pb-20">
          <h2 className="display pb-6 text-[30px] text-carbon-ink sm:text-[44px]">
            The rest of the site
          </h2>
          <ul className="border-t border-chalk">
            {ELSEWHERE.map((m) => (
              <li key={m.href} className="border-b border-chalk">
                <Link
                  href={m.href}
                  className="group grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-6 gap-y-1 py-5 transition-colors hover:bg-soft-stone sm:grid-cols-[220px_minmax(0,1fr)_auto] sm:gap-x-10 sm:px-3"
                >
                  <h3 className="display text-xl text-carbon-ink sm:text-2xl">
                    {m.title}
                  </h3>
                  <p className="text-body leading-[1.55] text-ashen">
                    {m.body}
                  </p>
                  <ArrowRight className="hidden h-5 w-5 shrink-0 text-mist transition-colors group-hover:text-carbon-ink sm:block" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <Faq />
        <ClosingCta />
      </main>

      <Footer />
    </>
  );
}
