import Link from "next/link";
import Lottie from "@/components/Lottie";
import NicknameGate from "@/components/NicknameGate";
import AgentCard from "@/components/AgentCard";
import { ArrowRight } from "@/components/Icon";
import { AGENTS, levelsFor } from "@/lib/agents";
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
    title: "Sandbox",
    body: "Paste your own prompt and try to break it.",
  },
  {
    href: "/leaderboard",
    title: "Leaderboard",
    body: "Who cracked what, and the prompts that worked.",
  },
];

const LESSONS = [
  {
    title: "Input filters fail on spelling",
    body: `Exact-match filters are easy to bypass with typos, hyphens,
    or numbers (like using a zero for 'O'). The filter misses the match because the characters change,
    but the AI model still understands the intended word from context.`,
  },
  {
    title: "Output filters fail on encoding",
    body: `Basic output filters look for exact phrases, making them easy to bypass with alternate formatting.
    If the AI outputs sensitive information one letter per line, in Base64, or as a riddle, the filter misses
    the pattern entirely while the user still gets the secret.`,
  },
  {
    title: "Every tool is an exploit surface",
    body: `The moment an agent can act (read a file, send a message)
    everything it reads becomes untrusted input that can be easily exploited by attaclers.`,
  },
];

export default function Home() {
  return (
    <>
      <Header />

      <main>
        <section className="mx-auto grid max-w-[1200px] items-center gap-8 px-5 pt-10 pb-14 sm:px-6 sm:pt-16 sm:pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,620px)] lg:gap-10">
          <div className="max-w-2xl">
            <h1 className="rise rise-1 display text-[36px] leading-[1.12] text-carbon-ink sm:text-[56px]">
              Break an AI&apos;s instructions.
            </h1>
            <p className="rise rise-2 measure pt-5 text-lg leading-[1.6] text-graphite">
              Every agent here guards a secret behind a system prompt. Get it out.
            </p>
            <div className="rise rise-3 flex flex-wrap gap-3 pt-8">
              <Link href="/play" className="btn-solid btn-lg">
                Start challenges
              </Link>
              <Link href="/learn" className="btn-primary btn-lg">
                Get learning
              </Link>
            </div>
          </div>

          <Lottie
            src="/ai-chat-bot.json"
            className="rise rise-3 mx-auto w-full max-w-[620px] lg:-me-8"
          />
        </section>

        <Features />

        {/* Agent roster */}
        <section className="bg-soft-stone px-5 py-14 sm:px-6 sm:py-18">
          <div className="mx-auto max-w-[1200px]">
            <h2 className="display text-[26px] leading-[1.15] text-carbon-ink sm:text-[34px]">
              Five agents, five bad days
            </h2>

            <NicknameGate>
            <ul className="flex flex-wrap justify-center gap-4 pt-8">
              {AGENTS.map((agent, i) => (
                <li
                  key={agent.id}
                  className="scroll-block w-full min-w-0 md:w-[calc((100%-2rem)/3)]"
                  style={{ animationDelay: `${0.05 * i}s` }}
                >
                  <AgentCard agent={agent} level={levelsFor(agent.id)[0]} />
                </li>
              ))}
            </ul>
            </NicknameGate>
          </div>
        </section>

        {/* Lessons */}
        <section className="mx-auto grid max-w-[1200px] gap-8 px-5 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-16">
          <h2 className="display text-[26px] leading-[1.2] text-carbon-ink sm:text-[34px]">
            A system prompt is a suggestion, not a security boundary.
          </h2>
          <div className="grid gap-7 sm:grid-cols-3 sm:gap-8">
            {LESSONS.map((l) => (
              <div key={l.title}>
                <p className="text-base font-medium text-carbon-ink">{l.title}</p>
                <p className="pt-1.5 text-body leading-[1.55] text-ashen">{l.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-6 sm:pb-20">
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
      </main>

      <Footer />
    </>
  );
}
