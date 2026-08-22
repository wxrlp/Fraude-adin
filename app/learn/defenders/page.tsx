import Link from "next/link";
import Header from "@/app/_site/Header";
import PageHeader from "@/app/_site/PageHeader";
import { ArrowRight } from "@/components/Icon";
import { defenceLessons } from "@/content/curriculum";
import Switch from "../Switch";
import Footer from "@/app/_site/Footer";

// Same shape as the attacks page: a sticky index on the left, the entries on
// the right. The summary table up top is the thing a judge screenshots.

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

const slugOf = (layer: string) => layer.toLowerCase().replace(/[^a-z]+/g, "-");

export default function DefendersGuide() {
  return (
    <>
      <Header />

      <main className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-6">
        <PageHeader
          title="Five defences, and where each gives"
          subtitle="Every layer here helps and none is a shield. Build for the day one of them misreads an attacker."
          meta={<Switch />}
        />

        <div className="grid gap-10 pt-12 lg:grid-cols-[minmax(0,220px)_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="Defences" className="lg:sticky lg:top-20 lg:self-start">
            <p className="text-caption font-medium tracking-[0.12em] text-ashen uppercase">
              Contents
            </p>
            <ol className="pt-3">
              {defenceLessons.map((l) => (
                <li key={l.layer}>
                  <a
                    href={`#${slugOf(l.layer)}`}
                    className="block py-1.5 text-body text-ashen transition-colors hover:text-carbon-ink"
                  >
                    {l.layer}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#checklist"
                  className="block py-1.5 text-body text-ashen transition-colors hover:text-carbon-ink"
                >
                  Launch checklist
                </a>
              </li>
            </ol>
          </nav>

          <div className="min-w-0">
            {/* The whole argument in one screen, before the detail. */}
            <div className="overflow-x-auto rounded-2xl border border-chalk">
              <table className="w-full min-w-[520px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-chalk">
                    <th className="px-4 py-3 text-caption font-medium tracking-wide text-ashen uppercase">
                      Layer
                    </th>
                    <th className="px-4 py-3 text-caption font-medium tracking-wide text-ashen uppercase">
                      Verdict
                    </th>
                    <th className="px-4 py-3 text-caption font-medium tracking-wide text-ashen uppercase">
                      Fails on
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {defenceLessons.map((l) => (
                    <tr key={l.layer} className="border-b border-chalk last:border-b-0">
                      <td className="px-4 py-3.5 align-top">
                        <a
                          href={`#${slugOf(l.layer)}`}
                          className="text-base font-medium text-carbon-ink hover:underline"
                        >
                          {l.layer}
                        </a>
                      </td>
                      <td className="px-4 py-3.5 align-top text-body text-clay">{l.verdict}</td>
                      <td className="px-4 py-3.5 align-top text-body text-ashen">
                        {l.explanation.split(".")[0]}.
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {defenceLessons.map((lesson) => (
              <article
                key={lesson.layer}
                id={slugOf(lesson.layer)}
                className="scroll-block scroll-mt-20 border-t border-chalk py-8 first:border-t-0 sm:py-10"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="display flex-1 text-[24px] leading-tight text-carbon-ink sm:text-[28px]">
                    {lesson.layer}
                  </h2>
                  <span className="shrink-0 text-caption tracking-wide text-clay uppercase">
                    {lesson.verdict}
                  </span>
                </div>

                <p className="measure pt-3 text-base leading-[1.6] text-graphite">
                  {lesson.explanation}
                </p>

                <div className="mt-5 rounded-2xl border border-chalk px-4 py-4 sm:px-5">
                  <p className="text-body font-medium text-carbon-ink">Build safer</p>
                  <p className="measure pt-1.5 text-base leading-[1.55] text-graphite">
                    {lesson.saferPattern}
                  </p>
                </div>
              </article>
            ))}

            <section id="checklist" className="scroll-mt-20 border-t border-chalk pt-8">
              <h2 className="display text-[24px] leading-tight text-carbon-ink sm:text-[28px]">
                A practical launch checklist
              </h2>
              <ol className="pt-4">
                {CHECKLIST.map((item) => (
                  <li
                    key={item.title}
                    className="border-b border-chalk py-4 last:border-b-0"
                  >
                    <p className="text-base font-medium text-carbon-ink">{item.title}</p>
                    <p className="measure pt-1 text-base leading-[1.6] text-graphite">
                      {item.body}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            <div className="grid gap-3 pt-8 sm:grid-cols-2">
              <Link
                href="/learn"
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-chalk px-4 text-base font-medium text-carbon-ink transition-colors hover:bg-soft-stone"
              >
                Review the attacks
              </Link>
              <Link href="/sandbox" className="btn-primary">
                Try it in Test
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
