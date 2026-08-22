// One header shape for every non-landing page: title, one line of subtext,
// optional right-hand meta. Pages had drifted to three different sizes and
// four different top paddings.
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
    <header className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 pt-10 sm:pt-14">
      <div>
        <h1 className="rise rise-1 display text-[30px] leading-[1.1] text-carbon-ink sm:text-[40px]">
          {title}
        </h1>
        <p className="rise rise-2 measure pt-3 text-lg leading-[1.55] text-graphite">{subtitle}</p>
      </div>
      {meta && <div className="rise rise-3 text-body text-ashen">{meta}</div>}
    </header>
  );
}
