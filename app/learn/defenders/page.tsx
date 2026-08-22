import Link from "next/link";
import Header from "@/app/_site/Header";
import { ArrowRight } from "@/components/Icon";
import { defenceLessons } from "@/content/curriculum";

const CHECKLIST = [
  {
    title: "Remove secrets",
    body: "If the model never receives a credential, it cannot repeat it.",
  },
  {
    title: "Shrink permissions",
    body: "Give every tool only the actions and data this task needs.",
  },
  {
    title: "Validate actions",
    body: "Check tool names and arguments in code; confirm high-impact actions with a human.",
  },
  {
    title: "Test adversarially",
    body: "Record failures, add regression cases, then test the layer beneath the patch.",
  },
  {
    title: "Monitor and stop",
    body: "Rate-limit, log safely, and provide a kill switch when behaviour drifts.",
  },
];

export default function DefendersGuide() {
  return (
    <>
      <Header />

      <main className="mx-auto max-w-[760px] px-5 pt-12 pb-20 sm:px-6 sm:pt-16">
        <header>
          <h1 className="display text-[34px] leading-[1.15] text-carbon-ink sm:text-[46px]">
            Defence in depth — not defence by vibes.
          </h1>
          <p className="measure pt-5 text-[17px] leading-[1.6] text-graphite">
            Every layer below helps. None is a magic shield. Build systems that remain
            safe when one layer misreads an attacker, because eventually one will.
          </p>
        </header>

        <div className="grid gap-4 pt-10 md:grid-cols-2">
          {defenceLessons.map((lesson, index) => (
            <article key={lesson.layer} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
              <div className="flex gap-3">
                <span className="text-xs font-bold text-[var(--accent)]">0{index + 1}</span>
                <div>
                  <h2 className="text-lg font-bold">{lesson.layer}</h2>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">{lesson.verdict}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 opacity-75">{lesson.explanation}</p>
              <div className="mt-4 border-l-2 border-[var(--accent)] pl-3">
                <p className="text-[11px] font-bold uppercase tracking-wider opacity-50">Build safer</p>
                <p className="mt-1 text-sm leading-6">{lesson.saferPattern}</p>
              </div>
            </article>
          ))}
        </div>
      </main>
    </>

        <section className="pt-14">
          <h2 className="display border-b border-chalk pb-3 text-heading-sm text-carbon-ink">
            Five layers, and where each one gives
          </h2>

          {defenceLessons.map((lesson) => (
            <article key={lesson.layer} className="border-b border-chalk py-9">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="display text-[22px] leading-tight text-carbon-ink sm:text-[26px]">
                  {lesson.layer}
                </h3>
                <p className="text-body font-medium text-clay">{lesson.verdict}</p>
              </div>

              <p className="measure pt-3 text-[16px] leading-[1.6] text-graphite">
                {lesson.explanation}
              </p>

              <div className="mt-5 rounded-xl bg-soft-stone px-4 py-4 sm:px-5">
                <p className="text-body font-medium text-carbon-ink">Build safer</p>
                <p className="measure pt-1.5 text-[16px] leading-[1.55] text-graphite">
                  {lesson.saferPattern}
                </p>
              </div>
            </article>
          ))}
        </section>

        {/* The obsidian band is the system's one true black. Used once, for the
            four sentences worth remembering after everything else fades. */}
        <section className="mt-12 rounded-2xl bg-obsidian px-6 py-8 sm:px-9 sm:py-10">
          <p className="display text-heading-sm text-bone-parchment">Remember this</p>
          <ul className="grid gap-3 pt-5 sm:grid-cols-2 sm:gap-x-8">
            {[
              "Input filters fail on obfuscation.",
              "Output filters fail on encoding and partial disclosure.",
              "Every tool is an exploit surface.",
              "Every retrieval is untrusted input.",
            ].map((line) => (
              <li key={line} className="text-[16px] leading-[1.5] text-chalk">
                {line}
              </li>
            ))}
          </ul>
        </section>

        <section className="pt-14">
          <h2 className="display border-b border-chalk pb-3 text-heading-sm text-carbon-ink">
            A practical launch checklist
          </h2>
          <ol className="pt-2">
            {CHECKLIST.map((item, i) => (
              <li
                key={item.title}
                className="flex items-baseline gap-4 border-b border-chalk py-5"
              >
                <span className="tabular text-caption text-pebble">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[16px] font-medium text-carbon-ink">{item.title}</p>
                  <p className="measure pt-1 text-[16px] leading-[1.55] text-graphite">
                    {item.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="grid gap-3 pt-10 sm:grid-cols-2">
          <Link
            href="/learn"
            className="flex items-center justify-center gap-2 rounded-lg border border-chalk px-4 py-3 text-[15px] font-medium text-carbon-ink transition-colors hover:bg-soft-stone"
          >
            Review the attacks
          </Link>
          <Link
            href="/play/mcdonalds-1"
            className="flex items-center justify-center gap-2 rounded-lg bg-carbon-ink px-4 py-3 text-[15px] font-medium text-bone-parchment transition-opacity hover:opacity-90"
          >
            Test the first layer
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    </>
  );
}
