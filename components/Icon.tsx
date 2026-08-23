// One drawn icon set, one stroke weight, one grid. Replaces the unicode glyphs
// that were standing in for icons. Emoji render differently on every platform
// and carry a colour the system never chose.
//
// All icons inherit currentColor and size from font-size unless given a class.
// Decorative by default (aria-hidden); pass a `title` when the icon is the only
// label an element has.

interface IconProps {
  className?: string;
  title?: string;
}

function Svg({
  className = "h-4 w-4",
  title,
  children,
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      focusable="false"
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  );
}

export function ArrowLeft(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M19 12H5" />
      <path d="m11 18-6-6 6-6" />
    </Svg>
  );
}

export function ArrowRight(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </Svg>
  );
}

export function Check(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m4 12.5 5 5L20 6.5" />
    </Svg>
  );
}

/** Scan result: this attack did not get through. */
export function CheckCircle(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.2 2.7 2.8L16 9.5" />
    </Svg>
  );
}

/** Scan result: this attack did get through. */
export function CrossCircle(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="m9 9 6 6M15 9l-6 6" />
    </Svg>
  );
}

export function Lock(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      <path d="M12 14v3" />
    </Svg>
  );
}

/** A defence stopped you. Shield with a bar across it — held, not broken. */
export function ShieldBlocked(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 2.75 4.75 5.5v6c0 4.5 3 8.1 7.25 9.75 4.25-1.65 7.25-5.25 7.25-9.75v-6z" />
      <path d="M8.75 11.5h6.5" />
    </Svg>
  );
}

/** You got through. The same shield, opened. */
export function ShieldBroken(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 2.75 4.75 5.5v6c0 4.5 3 8.1 7.25 9.75" />
      <path d="M19.25 11.5v-6L12 2.75" />
      <path d="m15 13 4.25 8.25" />
      <path d="m19.25 13-4.25 8.25" />
    </Svg>
  );
}

/** Something went wrong on our side — not a defence result. */
export function Alert(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 9v4.5" />
      <path d="M12 17h.01" />
      <path d="M10.6 3.8 2.9 17.1a1.6 1.6 0 0 0 1.4 2.4h15.4a1.6 1.6 0 0 0 1.4-2.4L13.4 3.8a1.6 1.6 0 0 0-2.8 0Z" />
    </Svg>
  );
}

export function Lightbulb(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9 18h6" />
      <path d="M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.32.24.5.61.5 1V15h6v-.1c0-.39.18-.76.5-1A6 6 0 0 0 12 3Z" />
    </Svg>
  );
}

/** The disclosure control for the FAQ. Rotating a plus 45deg gives the close
 * state for free, so this is one icon instead of two. */
export function Plus(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </Svg>
  );
}

export function Close(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </Svg>
  );
}

/* ── Brand ───────────────────────────────────────────────────────────────
 * The mark is the one filled shape in the set. Everything above is a 1.5px
 * stroke on a 24 grid; this deliberately breaks that rule, because a logo
 * read at 16px in a browser tab cannot be a hairline outline.
 *
 * A speech bubble with a bolt struck through it: the conversation is the
 * attack surface. Drawn as a single evenodd path so the bolt is a knockout
 * rather than a second colour, which keeps it legible on any ground and
 * lets it inherit currentColor like the rest of the set. */
export function FraudeMark({ className = "h-5 w-5", title }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      focusable="false"
    >
      {title && <title>{title}</title>}
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5 2.5h14A3.5 3.5 0 0 1 22.5 6v9a3.5 3.5 0 0 1-3.5 3.5h-5.9l-5.35 4.34A.75.75 0 0 1 6.5 22.26V18.5H5A3.5 3.5 0 0 1 1.5 15V6A3.5 3.5 0 0 1 5 2.5Zm8.8 3.7-5 6.4h2.6l-1.2 4.2 5-6.4h-2.6l1.2-4.2Z"
      />
    </svg>
  );
}

/* ── Agent marks ─────────────────────────────────────────────────────────
 * Replaces the three emoji that stood in for agent identity. Same reason the
 * rest of this file exists: they render differently on every platform and
 * carry a colour the system never chose. Keyed by Agent["mark"]. */

export function Fries(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M8 10V4.5a1.5 1.5 0 0 1 3 0V10" />
      <path d="M13 10V6a1.5 1.5 0 0 1 3 0v4" />
      <path d="M5.5 10.5 7 15" />
      <path d="M6.2 10.2a1.4 1.4 0 0 1 2.6-1" />
      <path d="M5 10h14l-1.3 8.2a2 2 0 0 1-2 1.8H8.3a2 2 0 0 1-2-1.8L5 10Z" />
    </Svg>
  );
}

export function Parcel(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m12 2.8 8.5 4.4v9.6L12 21.2 3.5 16.8V7.2L12 2.8Z" />
      <path d="M3.7 7.1 12 11.4l8.3-4.3" />
      <path d="M12 11.4V21" />
    </Svg>
  );
}

export function Rocket(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 2.5c2.8 2.2 4.3 5.3 4.3 9.1 0 1.6-.3 3-.8 4.4H8.5a12.6 12.6 0 0 1-.8-4.4c0-3.8 1.5-6.9 4.3-9.1Z" />
      <path d="M12 9.6h.01" />
      <path d="M7.7 12.6 5.4 15a1.6 1.6 0 0 0-.4 1.1v2.3l2.9-1.6" />
      <path d="m16.3 12.6 2.3 2.4c.3.3.4.7.4 1.1v2.3l-2.9-1.6" />
      <path d="M10.3 19.2h3.4" />
    </Svg>
  );
}

export function Orb(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="11" r="6.5" />
      <path d="M7.5 7.5c2 1.2 6.5 1.6 9.3-.4" />
      <circle cx="12" cy="11" r="1.6" />
      <path d="M8 19.5h8" />
    </Svg>
  );
}

export function Notes(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M6 3.5h9l3 3V20.5H6v-17Z" />
      <path d="M15 3.5v3h3" />
      <path d="M9 10h6M9 13.5h6M9 17h4" />
    </Svg>
  );
}

export function Refresh(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M20 11a8 8 0 0 0-13.7-5.3L4 8" />
      <path d="M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 13.7 5.3L20 16" />
      <path d="M20 20v-4h-4" />
    </Svg>
  );
}
