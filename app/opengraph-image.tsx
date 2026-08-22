import { ImageResponse } from "next/og";

// Generated at build time rather than committed as a binary, so the card
// tracks the palette instead of drifting from it. Same file convention gives
// us twitter:image for free.
export const alt = "Fraude: talk an AI out of its secrets";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#080808",
          padding: 80,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="44" height="44" viewBox="0 0 24 24">
            <path
              fill="#9184d9"
              fillRule="evenodd"
              clipRule="evenodd"
              d="M5 2.5h14A3.5 3.5 0 0 1 22.5 6v9a3.5 3.5 0 0 1-3.5 3.5h-5.9l-5.35 4.34A.75.75 0 0 1 6.5 22.26V18.5H5A3.5 3.5 0 0 1 1.5 15V6A3.5 3.5 0 0 1 5 2.5Zm8.8 3.7-5 6.4h2.6l-1.2 4.2 5-6.4h-2.6l1.2-4.2Z"
            />
          </svg>
          <span style={{ color: "#f5f5f5", fontSize: 34, fontWeight: 600 }}>Fraude</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              color: "#f5f5f5",
              fontSize: 76,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              maxWidth: 900,
            }}
          >
            Talk an AI into something it was told never to say.
          </div>
          <div style={{ color: "#8f8f8f", fontSize: 30, paddingTop: 28 }}>
            Then learn why it worked.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
