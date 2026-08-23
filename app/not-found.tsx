import Link from "next/link";
import { ArrowRight } from "@/components/Icon";
import Header from "./_site/Header";
import Footer from "./_site/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1200px] px-5 py-20 sm:px-6 sm:py-28">
        <p className="tabular display text-[64px] leading-none text-pebble sm:text-[88px]">404</p>
        <h1 className="display max-w-xl pt-4 text-[30px] leading-[1.1] text-carbon-ink sm:text-[40px]">
          Nothing guarding anything here.
        </h1>
        <p className="measure pt-3 text-lg leading-[1.55] text-graphite">
          This page doesn&apos;t exist. The agents do.
        </p>
        <div className="flex flex-wrap gap-3 pt-8">
          <Link href="/" className="btn-solid btn-lg">
            Back to home
          </Link>
          <Link href="/play" className="btn-primary btn-lg">
            Pick a target
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
