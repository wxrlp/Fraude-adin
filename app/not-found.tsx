import Link from "next/link";
import { ArrowRight } from "@/components/Icon";
import Header from "./_site/Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto flex max-w-[1200px] flex-col items-start px-5 py-20 sm:px-6 sm:py-32">
        <h1 className="display max-w-xl text-[30px] leading-[1.2] text-carbon-ink sm:text-heading">
          Nothing here. You did not break anything — this page genuinely does not exist.
        </h1>
        <p className="measure pt-4 text-[16px] leading-[1.6] text-graphite">
          Probably a mistyped level id. The real ones are on the play screen.
        </p>
        <Link
          href="/play"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-carbon-ink px-5 py-3 text-[15px] font-medium text-bone-parchment transition-opacity hover:opacity-90"
        >
          Back to the agents
          <ArrowRight className="h-4 w-4" />
        </Link>
      </main>
    </>
  );
}
