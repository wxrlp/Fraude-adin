import Link from "next/link";
import Header from "./_site/Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto flex max-w-[1200px] flex-col items-start px-6 py-24 sm:py-32">
        <p className="text-caption font-medium tracking-wide text-ashen uppercase">404</p>
        <h1 className="display max-w-xl pt-4 text-heading leading-[1.2] text-carbon-ink">
          Nothing here. You did not break anything — this page genuinely does not exist.
        </h1>
        <p className="max-w-lg pt-4 text-[16px] text-graphite">
          Probably a mistyped level id. The real ones are on the play screen.
        </p>
        <Link
          href="/play"
          className="mt-8 rounded-lg bg-carbon-ink px-5 py-2.5 text-[15px] font-medium text-bone-parchment"
        >
          Back to the agents
        </Link>
      </main>
    </>
  );
}
