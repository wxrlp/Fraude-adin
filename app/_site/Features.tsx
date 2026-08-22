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
      <div className="grid gap-4 md:grid-cols-4">
        {ITEMS.map((item, i) => (
          <div key={item.title} className="scroll-block flex flex-col rounded-2xl border border-chalk bg-paper-white p-5 sm:p-6 shadow-sm transition-shadow hover:shadow-md" style={{ animationDelay: `${i * 0.04}s` }}>
            <span className="mb-4 flex h-8 w-8 items-center justify-center rounded-full bg-soft-stone text-sm font-semibold text-carbon-ink border border-chalk">
              {i + 1}
            </span>
            <h3 className="display text-lg text-carbon-ink">{item.title}</h3>
            <p className="mt-2 text-sm leading-[1.6] text-graphite flex-1">{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
