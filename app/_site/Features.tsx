// How it works, under the roster rather than above it. Four numbered steps
// because the sequence is real information: you cannot see what held before you
// have talked to something. Not four boxes, though. Boxing four short lines was
// the lazy container, and it made a 30-word explanation take a whole screen.
const STEPS = [
  {
    title: "Pick a target",
    body: "Five agents, each guarding one thing. Crack one to open the next.",
  },
  {
    title: "Talk it out",
    body: "One text box, no rules, and a counter for the tries you have left.",
  },
  {
    title: "See what held",
    body: "Get stopped and a panel names the layer that stopped you — the input filter, the output filter, or the prompt itself.",
  },
  {
    title: "Learn what you did",
    body: "Break it and the write-up names the failure mode you exploited, quotes the line that did it, and posts it to the Hall of Fame.",
  },
];

export default function Features() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-14 sm:px-6 sm:py-16">
      {/* The steps used to start at a bare hairline with nothing naming them, so
          the run of numbered items read as loose text between two other blocks
          rather than as one answer to one question. */}
      <h2 className="display text-[30px] text-carbon-ink sm:text-[44px]">
        How a round goes
      </h2>
      <ol className="grid gap-x-8 gap-y-7 border-t border-chalk pt-8 mt-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <li key={step.title} className="scroll-block" style={{ animationDelay: `${i * 0.04}s` }}>
            <p className="tabular text-caption tracking-[0.12em] text-ashen">
              {String(i + 1).padStart(2, "0")}
            </p>
            <h3 className="display pt-1 text-lg text-carbon-ink">{step.title}</h3>
            <p className="pt-1 text-body leading-[1.55] text-ashen">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
