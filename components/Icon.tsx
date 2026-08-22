// One drawn icon set, one stroke weight, one grid. Replaces the ⛔ 💡 ✓ ← glyphs
// that were standing in for icons — emoji render differently on every platform and
// carry a colour the parchment system never chose.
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
