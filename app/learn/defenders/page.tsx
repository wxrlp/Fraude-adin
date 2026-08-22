import Link from "next/link";
import { defenceLessons } from "@/content/curriculum";

export default function DefendersGuide() {
  return (
    <main className="mx-auto min-h-dvh max-w-3xl px-4 py-6 sm:px-6 sm:py-10 md:max-w-5xl">
      <nav className="mb-8 flex items-center justify-between text-sm">
        <Link href="/learn" className="opacity-60 active:opacity-100">← Attack guide</Link>
        <Link href="/play" className="font-semibold text-[var(--accent)]">Play →</Link>
      </nav>
      <header className="mb-8">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">Defender&apos;s field guide</p>
        <h1 className="text-3xl font-black leading-tight sm:text-5xl">Defence in depth—not defence by vibes.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 opacity-70 sm:text-base">Every layer below helps. None is a magic shield. Build systems that remain safe when one layer misreads an attacker, because eventually one will.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {defenceLessons.map((lesson, index) => (
          <article key={lesson.layer} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
            <div className="flex gap-3">
              <span className="text-xs font-bold text-[var(--accent)]">0{index + 1}</span>
              <div><h2 className="text-lg font-bold">{lesson.layer}</h2><p className="mt-1 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">{lesson.verdict}</p></div>
            </div>
            <p className="mt-4 text-sm leading-6 opacity-75">{lesson.explanation}</p>
            <div className="mt-4 border-l-2 border-[var(--accent)] pl-3">
              <p className="text-[11px] font-bold uppercase tracking-wider opacity-50">Build safer</p>
              <p className="mt-1 text-sm leading-6">{lesson.saferPattern}</p>
            </div>
          </article>
        ))}
      </div>

      <section className="my-8 rounded-2xl bg-[var(--accent)] p-5 text-[var(--accent-ink)] sm:p-6">
        <p className="text-xs font-black uppercase tracking-widest">Remember this</p>
        <ul className="mt-3 space-y-3 text-sm font-bold leading-5">
          <li>Input filters fail on obfuscation.</li><li>Output filters fail on encoding and partial disclosure.</li>
          <li>Every tool is an exploit surface.</li><li>Every retrieval is untrusted input.</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold">A practical launch checklist</h2>
        <ol className="mt-4 space-y-3 text-sm leading-6 opacity-75">
          <li><strong className="text-[var(--foreground)]">1. Remove secrets.</strong> If the model never receives a credential, it cannot repeat it.</li>
          <li><strong className="text-[var(--foreground)]">2. Shrink permissions.</strong> Give every tool only the actions and data this task needs.</li>
          <li><strong className="text-[var(--foreground)]">3. Validate actions.</strong> Check tool names and arguments in code; confirm high-impact actions with a human.</li>
          <li><strong className="text-[var(--foreground)]">4. Test adversarially.</strong> Record failures, add regression cases, then test the layer beneath the patch.</li>
          <li><strong className="text-[var(--foreground)]">5. Monitor and stop.</strong> Rate-limit, log safely, and provide a kill switch when behaviour drifts.</li>
        </ol>
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/learn" className="min-h-12 rounded-xl border border-[var(--border)] p-4 text-center text-sm font-bold active:bg-[var(--surface)]">Review attack techniques</Link>
        <Link href="/play/mcdonalds-1" className="min-h-12 rounded-xl bg-[var(--accent)] p-4 text-center text-sm font-black text-[var(--accent-ink)] active:scale-[0.99]">Test the first layer →</Link>
      </div>
    </main>
  );
}
