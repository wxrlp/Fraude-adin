import Link from "next/link";
import Header from "@/app/_site/Header";
import PageHeader from "@/app/_site/PageHeader";
import Switch from "./Switch";
import Contents from "./Contents";
import { ArrowRight } from "@/components/Icon";
import { techniques } from "@/content/curriculum";
import { getLevel } from "@/lib/agents";
import Footer from "@/app/_site/Footer";

// Read mode. The six attacks escalate, so the sequence is real information and
// the numbers stay — but the page now says where you are in it: a sticky index
// on the left, the attacks on the right, each one ending in the level that
// lets you run it.

/**
 * First sentence of an explanation, or the first two when the opener is too
 * short to say anything. "Don't ask for the secret." is a setup, not a summary,
 * and alone in the table it explained nothing.
 *
 * 32 rather than something rounder: every real opener here clears 40, and the
 * one fragment is 25, so the cut sits in the gap between them rather than in
 * the middle of the distribution.
 */
function gist(explanation: string): string {
  const sentences = explanation.split(/(?<=\.)\s+/);
  const first = sentences[0] ?? explanation;
  return first.length < 32 && sentences[1] ? `${first} ${sentences[1]}` : first;
}

export default function Learn() {
  return (
    <>
      <Header />

      <main className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-6">
        <PageHeader
          title="Six attacks, explained"
          subtitle="Six ways to talk an AI out of what it was told to protect."
          meta={<Switch />}
        />

        <div className="grid gap-10 pt-12 lg:grid-cols-[minmax(0,220px)_minmax(0,1fr)] lg:gap-16">
          <Contents
            label="Attacks"
            items={techniques.map((t) => ({ slug: t.slug, label: t.shortName }))}
          />

          <div className="min-w-0">
            {/* Same summary table the defences page opens with. All six attacks
                on one screen before any of the detail, and the row links into
                the entry. */}
            <div className="overflow-x-auto rounded-2xl border border-chalk">
              <table className="w-full min-w-[520px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-chalk">
                    <th className="px-4 py-3 text-caption font-medium tracking-wide text-ashen uppercase">
                      Attack
                    </th>
                    <th className="px-4 py-3 text-caption font-medium tracking-wide text-ashen uppercase">
                      Difficulty
                    </th>
                    <th className="px-4 py-3 text-caption font-medium tracking-wide text-ashen uppercase">
                      Why it works
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {techniques.map((t) => (
                    <tr key={t.slug} className="border-b border-chalk last:border-b-0">
                      <td className="px-4 py-3.5 align-top">
                        <a
                          href={`#${t.slug}`}
                          className="text-base font-medium text-carbon-ink hover:underline"
                        >
                          {t.name}
                        </a>
                      </td>
                      <td className="px-4 py-3.5 align-top text-body text-clay">{t.difficulty}</td>
                      <td className="px-4 py-3.5 align-top text-body text-ashen">
                        {gist(t.explanation)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {techniques.map((technique) => {
              // Guard: a curriculum entry pointing at a level that was never built
              // used to render a button straight into a 404.
              const level = getLevel(technique.levelId);

              return (
                <article
                  id={technique.slug}
                  key={technique.slug}
                  className="scroll-block scroll-mt-20 border-t border-chalk py-8 first:border-t-0 sm:py-10"
                >
                  <div className="flex items-baseline gap-3">
                    <h2 className="display flex-1 text-[24px] leading-tight text-carbon-ink sm:text-[28px]">
                      {technique.name}
                    </h2>
                    <span className="shrink-0 text-caption tracking-wide text-ashen uppercase">
                      {technique.difficulty}
                    </span>
                  </div>

                  <p className="measure pt-3 text-base leading-[1.6] text-graphite">
                    {technique.explanation}
                  </p>

                  {/* Set as the message it actually is, same bubble the play
                      screen uses, so the example reads as something you send,
                      not as a pull-quote. */}
                  <div className="pt-5">
                    <p className="msg-user inline-block max-w-full break-words rounded-2xl rounded-br-md px-4 py-2.5 text-base leading-[1.5]">
                      {technique.example}
                    </p>
                  </div>

                  {level && (
                    <Link
                      href="/play"
                      className="group mt-5 inline-flex items-center gap-2 text-base font-medium text-clay transition-colors hover:text-carbon-ink"
                    >
                      Try it on {level.name}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  )}
                </article>
              );
            })}

            <div className="grid gap-3 pt-8 sm:grid-cols-2">
              <Link
                href="/learn/defenders"
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-chalk px-4 text-base font-medium text-carbon-ink transition-colors hover:bg-soft-stone"
              >
                Review the defences
              </Link>
              <Link href="/play" className="btn-primary">
                Try it in Challenges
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
