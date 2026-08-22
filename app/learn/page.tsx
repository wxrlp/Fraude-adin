import Link from "next/link";
import Faq from "@/app/_site/Faq";
import Header from "@/app/_site/Header";
import { ArrowRight, Lock } from "@/components/Icon";
import { techniques } from "@/content/curriculum";
import { getLevel } from "@/lib/agents";

// Read mode: comprehension first. The numbering stays because the sequence is
// real — the attacks escalate — but it's set quietly rather than as a badge.

export default function Learn() {
  return (
    <>
      <Header />

      <main className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-6">
        <header className="pt-12 sm:pt-16">
          <h1 className="display text-2xl leading-[1.15] text-carbon-ink sm:text-3xl">
            Six attacks, explained.
          </h1>
          <p className="measure pt-5 text-lg leading-[1.6] text-graphite">
            These attacks target our fake agents, not real services.
          </p>
        </header>

        <section aria-labelledby="techniques-heading" className="pt-14">
          <h2
            id="techniques-heading"
            className="display border-b border-chalk pb-3 text-heading-sm text-carbon-ink"
          >
            Six attacks, in order
          </h2>

          <div>
            {techniques.map((technique) => {
              // Guard: a curriculum entry pointing at a level that was never built
              // used to render a button straight into a 404.
              const level = getLevel(technique.levelId);

              return (
                <article
                  id={technique.slug}
                  key={technique.slug}
                  className="scroll-mt-6 border-b border-chalk py-9"
                >
                  <div>
                    <h3 className="display flex-1 text-xl leading-tight text-carbon-ink sm:text-2xl">
                      {technique.name}
                    </h3>
                  </div>

                  <p className="measure pt-3 text-base leading-[1.6] text-graphite">
                    {technique.explanation}
                  </p>

                  <figure className="mt-5 rounded-xl bg-soft-stone px-4 py-4 sm:px-5">
                    <blockquote className="text-base leading-[1.5] text-carbon-ink italic">
                      &ldquo;{technique.example}&rdquo;
                    </blockquote>
                    <figcaption className="measure pt-2.5 text-body leading-[1.5] text-ashen">
                      {technique.exampleNote}
                    </figcaption>
                  </figure>

                  {level && (
                    <Link
                      href={`/play/${level.id}`}
                      className="mt-5 inline-flex items-center gap-2 rounded-lg border border-chalk px-4 py-2.5 text-base font-medium text-carbon-ink transition-colors hover:bg-soft-stone"
                    >
                      <Lock className="h-4 w-4 text-mist" />
                      Try it in Sandbox
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <aside className="mt-12 rounded-2xl bg-clay/8 px-5 py-6 sm:px-7 sm:py-8">
          <h2 className="display text-xl text-carbon-ink">Need to secure a real app?</h2>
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

        <Faq heading="Related questions" />
      </main>
    </>
  );
}
