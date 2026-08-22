// Splits a line into word spans so each can light on its own delay off the
// shared view() timeline. Spans stay `display: inline` and carry no ARIA, so
// the accessibility tree and text selection still see one continuous sentence.
//
// The index goes out as a custom property rather than an inline animation-delay
// so the timing curve stays in globals.css with the rest of the motion.

export default function ScrollLit({
  text,
  className = "",
  as: Tag = "h1",
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "p";
}) {
  const words = text.split(" ");
  return (
    <Tag className={`scroll-lit ${className}`}>
      {words.map((w, i) => (
        <span key={`${w}-${i}`} style={{ "--i": i } as React.CSSProperties}>
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
