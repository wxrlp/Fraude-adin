import Image from "next/image";
import Link from "next/link";
import Lottie from "@/components/Lottie";

// The last thing on the landing page. Everything above it explains; this one
// asks. It gets the only full-bleed band on the page and the only place the
// mark is shown at size, so the page closes on the product's own face rather
// than trailing off into the footer.
//
// The waves are one animation mirrored on each side rather than a background
// glow: the glow was a second accent treatment competing with the buttons,
// which is exactly the thing the accent rule exists to prevent.
export default function ClosingCta() {
  return (
    <section className="relative overflow-clip border-t border-chalk bg-soft-stone">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-[280px] items-center opacity-40 md:flex lg:w-[340px]"
      >
        <Lottie src="/wave.json" aspectRatio="1 / 1" className="w-full" />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[280px] scale-x-[-1] items-center opacity-40 md:flex lg:w-[340px]"
      >
        <Lottie src="/wave.json" aspectRatio="1 / 1" className="w-full" />
      </div>

      <div className="relative mx-auto flex max-w-[1200px] flex-col items-center px-5 py-20 text-center sm:px-6 sm:py-28">
        <Image
          src="/logo-mark.png"
          alt=""
          width={112}
          height={112}
          className="h-20 w-20 sm:h-24 sm:w-24"
        />

        <h2 className="display display-xl max-w-[14ch] pt-7 text-[42px] text-carbon-ink sm:text-[72px] lg:text-[88px]">
          Go break something.
        </h2>

        {/* The same pair, the same way round, the same sizes as the hero. The
            arrow on the first one made it wider than its neighbour, so the two
            closing actions were visibly mismatched where the hero's are not. */}
        <div className="grid w-full max-w-[520px] grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)] gap-3 pt-9">
          <Link href="/play" className="btn-solid btn-lg">
            Start challenges
          </Link>
          <Link href="/learn" className="btn-primary btn-lg whitespace-nowrap">
            Explore attack techniques
          </Link>
        </div>
      </div>
    </section>
  );
}
