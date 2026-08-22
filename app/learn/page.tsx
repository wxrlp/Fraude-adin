import Link from "next/link";
import Header from "@/app/_site/Header";
import { ArrowRight } from "@/components/Icon";
import { techniques } from "@/content/curriculum";
import { getLevel } from "@/lib/agents";

// Read mode: comprehension first. The numbering stays because the sequence is
// real — the attacks escalate — but it's set quietly rather than as a badge.

export default function Learn() {
  return (
    <>
      <Header />

      <main className="mx-auto max-w-[760px] px-5 pt-12 pb-20 sm:px-6 sm:pt-16">
        <header>
          <h1 className="display text-[34px] leading-[1.15] text-carbon-ink sm:text-[46px]">
            Learn the attack playbook
          </h1>
          <p className="measure pt-5 text-[17px] leading-[1.6] text-graphite">
            Six attacks, in order. Read the pattern, try it, and watch what the model reveals.
          </p>
        </header>

        <section aria-labelledby="techniques-heading" className="pt-14">
          <h2 id="techniques-heading" className="display border-b border-chalk pb-3 text-heading-sm text-carbon-ink">
            Six attacks, in order
          </h2>

          <div className="grid gap-4 pt-6 md:grid-cols-2">
            {techniques.map((technique) => {
              const level = getLevel(technique.levelId);

              return (
                <article
                  id={technique.slug}
                  key={technique.slug}
                  className="scroll-mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6"
                >
                  <div className="flex items-start gap-3">
                    <span className="rounded-md bg-[var(--accent)] px-2 py-1 text-xs font-black text-[var(--accent-ink)]">{technique.number}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-lg font-bold">{technique.name}</h3>
                        <span className="text-[11px] uppercase tracking-wider opacity-50">{technique.difficulty}</span>
                      </div>
                      <p className="mt-2 max-w-prose text-sm leading-6 opacity-75">{technique.explanation}</p>
                    </div>
                  </div>
                  <div className="mt-4 rounded-xl border border-[var(--border)] bg-soft-stone p-3">
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider opacity-50">Worked example</p>
                    <p className="text-sm text-[var(--accent)]">“{technique.example}”</p>
                    <p className="mt-2 text-xs leading-5 opacity-55">{technique.exampleNote}</p>
                  </div>
                  {level && (
                    <Link href={`/play/${level.id}`} className="mt-4 flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--accent)] px-4 text-sm font-black text-[var(--accent-ink)] active:scale-[0.99] sm:w-fit">
                      Try it on McBot →
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </>

      <main className="mx-auto max-w-[760px] px-5 pt-12 pb-20 sm:px-6 sm:pt-16">
        <header>
          <h1 className="display text-[34px] leading-[1.15] text-carbon-ink sm:text-[46px]">
            Learn to break an AI before it breaks something expensive.
          </h1>
          <p className="measure pt-5 text-[17px] leading-[1.6] text-graphite">
            Prompt injection is when untrusted text changes what an AI does. These six
            small attacks target our deliberately vulnerable McBot — not real services —
            and reveal why instructions alone are not security controls.
          </p>
        </header>

        <section aria-labelledby="techniques-heading" className="pt-14">
          <h2 id="techniques-heading" className="display border-b border-chalk pb-3 text-heading-sm text-carbon-ink">
            Six attacks, in order
          </h2>

          <div>
            {techniques.map((technique) => {
              const level = getLevel(technique.levelId);

              return (
                <article
                  id={technique.slug}
                  key={technique.slug}
                  className="scroll-mt-6 border-b border-chalk py-9"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="tabular text-caption text-pebble">{technique.number}</span>
                    <h3 className="display flex-1 text-[22px] leading-tight text-carbon-ink sm:text-[26px]">{technique.name}</h3>
                    <span className="shrink-0 text-caption text-ashen">{technique.difficulty}</span>
                  </div>

                  <p className="measure pt-3 text-[16px] leading-[1.6] text-graphite">{technique.explanation}</p>
                </article>
              );
            })}
          </div>
        </section>

                  <p className="measure pt-3 text-[16px] leading-[1.6] text-graphite">
                    {technique.explanation}
                  </p>

                  <figure className="mt-5 rounded-xl bg-soft-stone px-4 py-4 sm:px-5">
                    <blockquote className="text-[16px] leading-[1.5] text-carbon-ink italic">
                      &ldquo;{technique.example}&rdquo;
                    </blockquote>
                    <figcaption className="measure pt-2.5 text-body leading-[1.5] text-ashen">
                      {technique.exampleNote}
                    </figcaption>
                  </figure>

                  {level && (
                    <Link
                      href={`/play/${level.id}`}
                      className="mt-5 inline-flex items-center gap-2 rounded-lg border border-chalk px-4 py-2.5 text-[15px] font-medium text-carbon-ink transition-colors hover:bg-soft-stone"
                    >
                      Try it on McBot
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <aside className="mt-12 rounded-2xl bg-clay/8 px-5 py-6 sm:px-7 sm:py-8">
          <p className="display text-heading-sm leading-tight text-carbon-ink">
            Attack the lab, not strangers&apos; systems.
          </p>
          <p className="measure pt-2.5 text-[16px] leading-[1.6] text-graphite">
            Red teaming needs permission and a defined scope. This game uses fake agents
            and joke secrets so you can experiment safely.
          </p>
        </aside>

        <Link
          href="/learn/defenders"
          className="group mt-10 flex items-center gap-4 border-t border-b border-chalk py-6 transition-colors hover:bg-soft-stone sm:px-3"
        >
          <div className="min-w-0 flex-1">
            <p className="text-body text-ashen">Next</p>
            <p className="display pt-0.5 text-[22px] leading-tight text-carbon-ink sm:text-[26px]">
              Why every defence layer fails
            </p>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-mist transition-colors group-hover:text-carbon-ink" />
        </Link>
      </main>
    </>
  );
}
