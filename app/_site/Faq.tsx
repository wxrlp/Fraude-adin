import { faq } from "@/content/faq";
import { Plus } from "@/components/Icon";

// Native <details>/<summary>. No state, no ARIA to get wrong, keyboard and
// screen reader support for free, and it works before hydration, which is why
// this is a server component with no "use client".
//
// The heading sits left and the list right, per the reference. On phones it
// stacks and the heading just becomes a normal section header.

export default function Faq({ heading = "Frequently asked questions" }: { heading?: string }) {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-16">
        <h2 className="display text-2xl leading-[1.15] text-carbon-ink sm:text-3xl">
          {heading}
        </h2>

        <div>
          {faq.map((item) => (
            <details
              key={item.q}
              className="group border-t border-chalk last:border-b [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-5 text-base font-medium text-carbon-ink marker:hidden sm:text-lg">
                {item.q}
                <Plus className="h-4 w-4 shrink-0 text-clay transition-transform duration-200 group-open:rotate-45" />
              </summary>
              <p className="measure pb-6 text-body leading-[1.6] text-graphite">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
