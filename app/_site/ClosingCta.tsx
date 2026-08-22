import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@/components/Icon";

// The last thing on the landing page. Everything above it explains; this one
// asks. It gets the only full-bleed band on the page and the only place the
// mark is shown at size, so the page closes on the product's own face rather
// than trailing off into the footer.
export default function ClosingCta() {
  return (
    <section className="relative overflow-clip border-t border-chalk bg-soft-stone">
      {/* Accent as a single soft bloom behind the mark — the same "line and
          glow" rule the buttons follow, at page scale. Sits under the content
          and is decorative only. */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[820px] max-w-[160%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-[110px]"
        style={{ background: "radial-gradient(closest-side, #006CFF, transparent)" }}
      />

      <div className="relative mx-auto flex max-w-[1200px] flex-col items-center px-5 py-20 text-center sm:px-6 sm:py-28">
        <Image
          src="/logo-mark.jpg"
          alt=""
          width={112}
          height={112}
          className="h-20 w-20 rounded-2xl object-cover shadow-lg sm:h-24 sm:w-24"
        />

        <h2 className="display max-w-[16ch] pt-7 text-[32px] leading-[1.05] text-carbon-ink sm:text-[52px]">
          Go break something.
        </h2>
        <p className="measure pt-4 text-lg leading-[1.55] text-graphite">
          Five agents, five secrets, and nothing between you and them but a sentence
          someone wrote in a system prompt.
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-9">
          <Link href="/play" className="btn-solid btn-lg ember">
            Start challenges
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/learn" className="btn-primary btn-lg">
            Read the attacks first
          </Link>
        </div>
      </div>
    </section>
  );
}
