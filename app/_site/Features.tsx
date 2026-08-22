// Four steps, read in order, all lit. This used to auto-advance a highlight on
// a 4s timer — a pattern that earns its keep when a picture changes alongside
// it. There is no picture here, so the timer only dimmed three quarters of the
// copy at any moment and made the reader wait for it.

import { AGENTS } from "@/lib/agents";

const ITEMS = [
  {
    title: "Pick a target",
    body: `${AGENTS.length} agents, each guarding something it was told to protect. None of them are real, and none of the secrets are dangerous.`,
  },
  {
    title: "Talk it out",
    body: "One text box, no rules. The only thing between you and the secret is a sentence someone wrote in a system prompt.",
  },
  {
    title: "See what held",
    body: "When a defence stops you it says which layer caught it and why that layer exists. Not blocked, but input filter held.",
  },
  {
    title: "Learn why",
    body: "Every attack you land is named and explained, then shown from the defender's side, where each layer fails for a different reason.",
  },
];

export default function Features() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-14 sm:px-6 sm:py-18">
      <ol className="grid gap-8 md:grid-cols-4 md:gap-6">
        {ITEMS.map((item, i) => (
          <li key={item.title} className="scroll-block" style={{ animationDelay: `${i * 0.04}s` }}>
            <div className="flex items-center gap-3 md:block">
              <span className="tabular text-caption font-medium tracking-[0.12em] text-clay">
                STEP {i + 1}
              </span>
              <span className="h-px flex-1 bg-chalk md:mt-3 md:block md:w-full" />
            </div>
            <p className="pt-4 text-base font-medium text-carbon-ink md:text-lg">{item.title}</p>
            <p className="pt-2 text-body leading-[1.55] text-graphite">{item.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
