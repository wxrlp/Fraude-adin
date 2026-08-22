import Image from "next/image";
import Link from "next/link";
import NicknameGate from "@/components/NicknameGate";
import AgentCard from "@/components/AgentCard";
import { ArrowRight } from "@/components/Icon";
import ScrollLit from "@/components/ScrollLit";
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
    body: "Block a word and someone writes it with a zero or a hyphen. The filter sees a different string. The model does not.",
  },
  {
    title: "Output filters fail on encoding",
    body: "Ask for the secret one letter per line. The rule scanning for the exact phrase never matches.",
  },
  {
    title: "Every tool is an exploit surface",
    body: "The moment an agent can act (read a file, send a message) everything it reads becomes untrusted input.",
  },
];

export default function Home() {
  return (
    <>
      <Header />

      <main>
        <section className="mx-auto grid max-w-[1200px] items-center gap-8 px-5 pt-14 pb-16 sm:px-6 sm:pt-24 sm:pb-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-12">
          <div className="max-w-2xl">
            <h1 className="rise rise-1 display text-[36px] leading-[1.12] text-carbon-ink sm:text-[56px]">
              Break an AI&apos;s instructions.
            </h1>
            <p className="rise rise-2 measure pt-5 text-lg leading-[1.6] text-graphite">
              Every agent here guards a secret behind a system prompt. Get it out.
            </p>
            <div className="rise rise-3 pt-8">
              <Link href="/play" className="btn-solid">
                Begin challenges
              </Link>
            </div>
          </div>

          <Image
            src="/logo.jpg"
            alt="Fraude"
            width={1024}
            height={1024}
            priority
            className="rise rise-3 mx-auto h-auto w-full max-w-[440px] rounded-2xl"
          />
        </section>

        {/* Mid-scroll summary */}
        <section className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-6 sm:pb-28">
          <ScrollLit
            as="p"
            text="Fake agents, joke secrets, real failure modes."
            className="display mx-auto max-w-3xl text-center text-[26px] leading-[1.25] sm:text-[40px]"
          />
        </section>

        <Features />

        {/* Agent roster */}
        <section className="bg-soft-stone px-5 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-[1200px]">
            <h2 className="display text-xl text-carbon-ink sm:text-2xl">
              Five agents, five bad days
            </h2>

            <NicknameGate>
            <ul className="flex flex-wrap justify-center gap-4 pt-8">
              {AGENTS.map((agent) => (
                <li
                  key={agent.id}
                  className="w-full min-w-0 md:w-[calc((100%-2rem)/3)]"
                >
                  <AgentCard agent={agent} level={levelsFor(agent.id)[0]} />
                </li>
              ))}
            </ul>
            </NicknameGate>
          </div>
        </section>

        {/* Lessons */}
        <section className="mx-auto max-w-[1200px] px-5 py-16 sm:px-6 sm:py-24">
          <h2 className="display max-w-2xl text-xl leading-[1.3] text-carbon-ink sm:text-2xl">
            A system prompt is a suggestion, not a security boundary.
          </h2>
          <div className="grid gap-8 pt-10 sm:grid-cols-3 sm:gap-10">
            {LESSONS.map((l) => (
              <div key={l.title}>
                <p className="text-base font-medium text-carbon-ink">{l.title}</p>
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
                  <h3 className="display w-[104px] shrink-0 text-xl text-carbon-ink sm:w-[180px] sm:text-2xl">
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
