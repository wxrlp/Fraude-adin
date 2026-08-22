"use client";

import { useEffect, useRef, useState } from "react";

// Four columns, one lit at a time, advancing on a timer with a rule that fills
// above the active one.
//
// No animation library. The fill is a CSS animation on a div that is keyed by
// the active index, so React remounts it and the animation restarts. That
// keying is the whole trick.
//
// Three things this must not do:
//  - auto-advance with no way to stop it. That is a WCAG 2.2.2 failure, so it
//    pauses on hover and on focus within.
//  - move at all under prefers-reduced-motion. Then every column is lit and
//    the timer never starts.
//  - run on a phone. Four columns do not fit at 375px, so below `md` they
//    stack and all four render lit. The highlight is a laptop affordance.

const STEP_MS = 4000;

const ITEMS = [
  {
    title: "Pick a target",
    body: "Three agents, each guarding something it was told to protect. None of them are real, and none of the secrets are dangerous.",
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
  const [active, setActive] = useState(0);
  const [still, setStill] = useState(false); // reduced motion, or paused
  const paused = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setStill(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (still) return;
    const id = setInterval(() => {
      if (!paused.current) setActive((i) => (i + 1) % ITEMS.length);
    }, STEP_MS);
    return () => clearInterval(id);
  }, [still]);

  return (
    <section
      className="mx-auto max-w-[1200px] px-5 py-16 sm:px-6 sm:py-20"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocusCapture={() => (paused.current = true)}
      onBlurCapture={() => (paused.current = false)}
    >
      <ul className="grid gap-8 md:grid-cols-4 md:gap-6">
        {ITEMS.map((item, i) => {
          // Below md every column is lit: no timer, no dimming.
          const lit = still || i === active;
          return (
            <li key={item.title}>
              <div className="relative h-px w-full bg-chalk md:mb-6">
                {!still && i === active && (
                  <span
                    key={active}
                    className="feature-fill absolute inset-y-0 left-0 hidden bg-carbon-ink md:block"
                    style={{ animationDuration: `${STEP_MS}ms` }}
                    aria-hidden
                  />
                )}
              </div>
              <p
                className={`pt-5 text-[15px] font-medium transition-colors duration-500 md:pt-0 md:text-[17px] ${
                  lit ? "text-carbon-ink" : "text-carbon-ink md:text-pebble"
                }`}
              >
                {item.title}
              </p>
              <p
                className={`pt-2 text-body leading-[1.55] transition-colors duration-500 ${
                  lit ? "text-graphite" : "text-graphite md:text-pebble"
                }`}
              >
                {item.body}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
