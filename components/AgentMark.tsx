import { Fries, Notes, Orb, Parcel, Rocket } from "./Icon";
import type { AgentMarkId } from "@/lib/types";

// The agent registry stores a mark ID, not a component, so lib/agents stays
// plain data that server code can import without pulling React in. This is the
// single place that turns one into the other.

const MARKS: Record<AgentMarkId, (p: { className?: string; title?: string }) => React.ReactNode> = {
  fries: Fries,
  parcel: Parcel,
  rocket: Rocket,
  orb: Orb,
  notes: Notes,
};

export default function AgentMark({
  mark,
  className,
  title,
}: {
  mark: AgentMarkId;
  className?: string;
  title?: string;
}) {
  const Mark = MARKS[mark];
  return <Mark className={className} title={title} />;
}
