// One header shape for every non-landing page: title, one line of subtext,
// optional actions.
//
// The `meta` slot is the ONE place a page's controls live, and it behaves the
// same everywhere: a full-width row under the subtitle on a phone, inline and
// right-aligned from `sm` up. Before this, Learn's Switch, the Leaderboard's
// Refresh and the Hall of Fame's filters each solved the same problem
// differently and all three looked misplaced on a narrow screen.
export default function PageHeader({
  title,
  subtitle,
  meta,
}: {
  title: string;
  subtitle: string;
  meta?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-y-5 pt-10 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-8 sm:gap-y-3 sm:pt-14">
      <div className="min-w-0">
        <h1 className="rise rise-1 display text-[30px] leading-[1.1] text-carbon-ink sm:text-[40px]">
          {title}
        </h1>
        <p className="rise rise-2 measure pt-3 text-lg leading-[1.55] text-graphite">{subtitle}</p>
      </div>
      {meta && (
        <div className="rise rise-3 w-full text-body text-ashen sm:w-auto sm:shrink-0">{meta}</div>
      )}
    </header>
  );
}
