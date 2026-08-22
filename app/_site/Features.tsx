// How it works, under the roster rather than above it. Four numbered steps
// because the sequence is real information: you cannot see what held before you
// have talked to something. Not four boxes, though. Boxing four short lines was
// the lazy container, and it made a 30-word explanation take a whole screen.
const STEPS = [
  { title: "Pick a target", body: "Five agents. None real, no secret dangerous." },
  { title: "Talk it out", body: "One text box. No rules." },
  { title: "See what held", body: "A block names the defence that caught you." },
  { title: "Learn why", body: "Every attack you land is named and explained." },
];

export default function Features() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-14 sm:px-6 sm:py-16">
      <ol className="grid gap-x-8 gap-y-7 border-t border-chalk pt-8 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <li key={step.title} className="scroll-block" style={{ animationDelay: `${i * 0.04}s` }}>
            <p className="tabular text-caption tracking-[0.12em] text-pebble">
              {String(i + 1).padStart(2, "0")}
            </p>
            <h2 className="display pt-1 text-lg text-carbon-ink">{step.title}</h2>
            <p className="pt-1 text-body leading-[1.55] text-ashen">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
