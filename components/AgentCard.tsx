import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Lock } from "@/components/Icon";
import { AGENT_PHOTOS } from "@/lib/agents/photos";
import type { Agent, Level } from "@/lib/types";

// Shared by /play and the landing-page roster so both stay the same card.
export default function AgentCard({
  agent,
  level,
  cracked = false,
  locked = false,
  unlockMessage,
  href,
  highlighted = false,
  onLockedClick,
}: {
  agent: Agent;
  level?: Level;
  cracked?: boolean;
  locked?: boolean;
  unlockMessage?: string;
  /** Landing page sends everyone to the roster instead of straight into a level. */
  href?: string;
  /** Briefly ringed when a locked card points at this one. */
  highlighted?: boolean;
  onLockedClick?: () => void;
}) {
  const art = (
    <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-chalk bg-soft-stone">
      <Image
        src={AGENT_PHOTOS[agent.id]}
        alt=""
        fill
        sizes="(min-width: 768px) 33vw, 100vw"
        className="object-cover"
      />
    </div>
  );

  if (!level) {
    return (
      <div className="flex min-h-[280px] flex-col overflow-hidden rounded-2xl border border-chalk bg-paper-white opacity-50">
        {art}
        <div className="p-5">
          <h2 className="display text-xl leading-tight text-ashen">{agent.name}</h2>
          <p className="pt-2 text-base text-pebble">Not built yet.</p>
        </div>
      </div>
    );
  }

  if (locked) {
    return (
      <button
        type="button"
        onClick={onLockedClick}
        aria-label={`${agent.name} locked. ${unlockMessage}`}
        className={`relative flex h-full min-h-[280px] w-full flex-col overflow-hidden rounded-2xl border bg-paper-white text-left transition-colors ${
          highlighted ? "border-clay ring-2 ring-clay" : "border-chalk"
        }`}
      >
        {art}
        <div className="flex-1 p-5 opacity-45">
          <h2 className="display text-xl leading-tight text-ashen">{agent.name}</h2>
          <p className="pt-2 text-base leading-[1.5] text-pebble">{agent.tagline}</p>
        </div>
        <div className="absolute inset-0 grid place-items-center bg-[var(--background)]/65 px-4">
          <span className="flex items-center gap-2 rounded-full border border-chalk bg-paper-white px-3 py-2 text-center text-xs font-medium text-carbon-ink shadow-sm">
            <Lock className="h-4 w-4 shrink-0" />
            {unlockMessage}
          </span>
        </div>
      </button>
    );
  }

  return (
    <Link
      href={href ?? `/play/${level.id}`}
      className={`group flex h-full min-h-[280px] flex-col overflow-hidden rounded-2xl border bg-paper-white transition-[transform,border-color,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:border-ashen active:scale-[0.98] ${
        highlighted ? "border-clay ring-2 ring-clay" : "border-chalk"
      }`}
    >
      {art}
      <div className="flex flex-1 items-start gap-4 p-5">
        <div className="min-w-0 flex-1">
          <h2 className="display text-xl leading-tight text-carbon-ink">{agent.name}</h2>
          <p className="pt-2 text-base leading-[1.5] text-ashen">{agent.tagline}</p>
        </div>
        {cracked ? (
          <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-clay">
            <Check className="h-4 w-4" />
            Cracked
          </span>
        ) : (
          <ArrowRight className="mt-0.5 h-5 w-5 shrink-0 text-mist transition-colors group-hover:text-carbon-ink" />
        )}
      </div>
    </Link>
  );
}
