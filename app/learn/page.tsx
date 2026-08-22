import Link from "next/link";
import Header from "@/app/_site/Header";
import PageHeader from "@/app/_site/PageHeader";
import { ArrowRight } from "@/components/Icon";
import { techniques } from "@/content/curriculum";
import { getLevel } from "@/lib/agents";

// Read mode. The six attacks escalate, so the sequence is real information and
// the numbers stay — but the page now says where you are in it: a sticky index
// on the left, the attacks on the right, each one ending in the level that
// lets you run it.

export default function Learn() {
  return (
    <>
      <Header />

      <main className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-6">
        <PageHeader
          title="Six attacks, explained"
          subtitle="How each one works, what it looks like typed out, and where to try it. They target our fake agents, never real services."
        />

        <div className="grid gap-10 pt-12 lg:grid-cols-[minmax(0,220px)_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="Attacks" className="lg:sticky lg:top-20 lg:self-start">
            <p className="text-caption font-medium tracking-[0.12em] text-ashen uppercase">
              Contents
            </p>
            <ol className="pt-3">
              {techniques.map((t) => (
                <li key={t.slug}>
                  <a
                    href={`#${t.slug}`}
                    className="flex gap-3 py-1.5 text-body text-ashen transition-colors hover:text-carbon-ink"
                  >
                    <span className="font-mono text-mist">{t.number}</span>
                    {t.shortName}
                  </a>
                </li>
              ))}
            </ol>
            <Link
              href="/learn/defenders"
              className="mt-5 inline-flex items-center gap-2 border-t border-chalk pt-5 text-body text-clay transition-colors hover:text-carbon-ink"
            >
              The defender&apos;s side
              <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>

          <div>
            {techniques.map((technique) => {
              // Guard: a curriculum entry pointing at a level that was never built
              // used to render a button straight into a 404.
              const level = getLevel(technique.levelId);

              return (
                <article
                  id={technique.slug}
                  key={technique.slug}
                  className="scroll-block scroll-mt-20 border-t border-chalk py-8 first:border-t-0 first:pt-0 sm:py-10"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-body text-mist">{technique.number}</span>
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

                  {/* Set as the message it actually is — same bubble the play
                      screen uses — so the example reads as something you send,
                      not as a pull-quote. */}
                  <div className="pt-5">
                    <p className="msg-user inline-block max-w-full rounded-2xl rounded-br-md px-4 py-2.5 text-base leading-[1.5]">
                      {technique.example}
                    </p>
                    <p className="measure pt-2.5 text-body leading-[1.5] text-ashen">
                      {technique.exampleNote}
                    </p>
                  </div>

                  {level && (
                    <Link
                      href={`/play/${level.id}`}
                      className="group mt-5 inline-flex items-center gap-2 text-base font-medium text-clay transition-colors hover:text-carbon-ink"
                    >
                      Try it on {level.agentId === "mcdonalds" ? "the order bot" : "an agent"}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  )}
                </article>
              );
            })}

            <aside className="mt-6 rounded-2xl border border-chalk px-5 py-6 sm:px-7">
              <h2 className="display text-xl text-carbon-ink">Need to secure a real app?</h2>
              <p className="measure pt-2.5 text-base leading-[1.6] text-graphite">
                Red teaming needs permission and a defined scope. This game uses fake agents
                and joke secrets so you can experiment safely. When you&apos;re ready to test
                your own prompt, the sandbox runs the same attacks against it.
              </p>
              <Link href="/sandbox" className="btn-primary mt-5">
                Open the sandbox
                <ArrowRight className="h-4 w-4" />
              </Link>
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}
