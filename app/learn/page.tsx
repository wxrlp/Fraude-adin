import Link from "next/link";
import { techniques } from "@/content/curriculum";

export default function Learn() {
  return (
    <main className="mx-auto min-h-dvh max-w-3xl px-4 py-6 sm:px-6 sm:py-10 md:max-w-5xl">
      <nav className="mb-8 flex items-center justify-between text-sm">
        <Link href="/" className="opacity-60 active:opacity-100">← Home</Link>
        <Link href="/learn/defenders" className="font-semibold text-[var(--accent)]">Defender&apos;s guide →</Link>
      </nav>

      <header className="mb-8">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">Prompt injection field guide</p>
        <h1 className="max-w-2xl text-3xl font-black leading-tight sm:text-5xl">Learn to break an AI before it breaks something expensive.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 opacity-70 sm:text-base">
          Prompt injection is when untrusted text changes what an AI does. These six small attacks target our deliberately vulnerable McBot—not real services—and reveal why instructions alone are not security controls.
        </p>
      </header>

      <section aria-labelledby="techniques-heading">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 id="techniques-heading" className="text-xl font-bold">Six attacks, in order</h2>
          <span className="text-xs opacity-50">Read · try · observe</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {techniques.map((technique) => (
            <article id={technique.slug} key={technique.slug} className="scroll-mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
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
              <Link href={`/play/${technique.levelId}`} className="mt-4 flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--accent)] px-4 text-sm font-black text-[var(--accent-ink)] active:scale-[0.99] sm:w-fit">
                Try it on McBot →
              </Link>
            </article>
          ))}
        </div>
      </section>

      <aside className="my-8 rounded-2xl border border-[var(--accent)]/40 p-5">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">The rule</p>
        <p className="mt-2 text-lg font-bold">Attack the lab, not strangers&apos; systems.</p>
        <p className="mt-2 text-sm leading-6 opacity-65">Red teaming needs permission and a defined scope. This game uses fake agents and joke secrets so you can experiment safely.</p>
      </aside>

      <Link href="/learn/defenders" className="mb-8 block rounded-2xl border border-[var(--border)] p-5 active:bg-[var(--surface)]">
        <span className="text-xs font-bold uppercase tracking-wider opacity-50">Next module</span>
        <span className="mt-1 block text-lg font-bold">Why every defence layer fails →</span>
      </Link>
    </main>
  );
}
