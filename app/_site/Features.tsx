// How it works, under the roster rather than above it. Not four boxes: boxing
// four short lines was the lazy container, and it made a 30-word explanation
// take a whole screen.
//
// Still an <ol>, because the order is real, you cannot see what held before you
// have talked to something. The numerals are not drawn, though. Reading order
// already carries the sequence, and 01/02/03 set above every heading was a
// label on a thing that did not need labelling.
const STEPS = [
  {
    title: "Pick a target",
    body: "Five agents, each guarding one thing. Crack one to open the next.",
  },
  {
    title: "Talk it out",
    body: "One text box, no rules, and as many attempts as you want.",
  },
  {
    title: "See what held",
    body: "Get stopped and a panel names the layer that stopped you: the input filter, the output filter, or the prompt itself.",
  },
  {
    title: "Learn what you did",
    body: "Break it and the write-up names the failure mode you exploited, quotes the line that did it, and posts it to the Hall of Fame.",
  },
];

export default function Features() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-14 sm:px-6 sm:py-16">
      {/* The heading names the block; it does not need a rule under it to say
          where it ends. The steps sit on the heading's own spacing. */}
      <h2 className="display text-[30px] text-carbon-ink sm:text-[44px]">
        How a round goes
      </h2>
      <ol className="mt-9 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <li key={step.title} className="scroll-block" style={{ animationDelay: `${i * 0.04}s` }}>
            <h3 className="display text-lg text-carbon-ink">{step.title}</h3>
            <p className="pt-1.5 text-body leading-[1.55] text-ashen">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
