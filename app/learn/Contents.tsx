"use client";

import { useEffect, useState } from "react";

// Shared by /learn and /learn/defenders — the two pages had the same nav copied
// twice, so the highlight would have had to be built twice too.
//
// Driven by a scroll handler rather than IntersectionObserver on purpose: an
// observer with a rootMargin band leaves the last section unhighlightable,
// because at the bottom of the page it can never reach the band. Reading
// positions directly means "the last heading you have scrolled past" is always
// answerable, including at both ends of the page.

export interface ContentItem {
  slug: string;
  label: string;
}

export default function Contents({
  items,
  label,
}: {
  items: ContentItem[];
  label: string;
}) {
  const [active, setActive] = useState(items[0]?.slug ?? "");

  useEffect(() => {
    // Unthrottled on purpose. This measures at most a handful of headings, and
    // an rAF throttle only adds a dependency on a frame callback that some
    // embedded/background contexts never deliver.
    const update = () => {
      // Matches scroll-mt-20 on the sections plus the sticky site header.
      const line = 96;
      let current = items[0]?.slug ?? "";
      for (const item of items) {
        const el = document.getElementById(item.slug);
        if (el && el.getBoundingClientRect().top <= line) current = item.slug;
      }
      // At the very bottom the last section may never cross the line — if the
      // page cannot scroll further, the last entry is the honest answer.
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2) {
        current = items[items.length - 1]?.slug ?? current;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  return (
    <nav aria-label={label} className="lg:sticky lg:top-20 lg:self-start">
      <p className="text-caption font-medium tracking-[0.12em] text-ashen uppercase">
        Contents
      </p>
      <ol className="pt-2">
        {items.map((item) => {
          const on = item.slug === active;
          return (
            <li key={item.slug}>
              <a
                href={`#${item.slug}`}
                aria-current={on ? "true" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-lg pr-2 text-body transition-colors ${
                  on ? "text-carbon-ink" : "text-ashen hover:text-carbon-ink"
                }`}
              >
                {/* A 1px rule that fills with the accent, rather than a colour
                    swap alone — position stays legible without relying on the
                    difference between two greys. */}
                <span
                  aria-hidden
                  className={`h-5 w-[2px] shrink-0 rounded-full transition-colors ${
                    on ? "bg-clay" : "bg-chalk"
                  }`}
                />
                <span className={on ? "font-medium" : undefined}>{item.label}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
