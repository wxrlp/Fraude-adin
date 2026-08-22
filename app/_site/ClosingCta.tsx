import Image from "next/image";
import Link from "next/link";
import Lottie from "@/components/Lottie";
import { ArrowRight } from "@/components/Icon";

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
          src="/logo-mark.jpg"
          alt=""
          width={112}
          height={112}
          className="h-20 w-20 rounded-2xl object-cover shadow-lg sm:h-24 sm:w-24"
        />

        <h2 className="display max-w-[16ch] pt-7 text-[32px] leading-[1.05] text-carbon-ink sm:text-[52px]">
          Go break something.
        </h2>

        <div className="flex flex-wrap justify-center gap-3 pt-9">
          <Link href="/play" className="btn-solid btn-lg">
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
