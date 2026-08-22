import { ImageResponse } from "next/og";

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
          alignItems: "center",
          justifyContent: "center",
          background: "#080808",
          fontFamily: "sans-serif",
        }}
      >
        <svg width="120" height="120" viewBox="0 0 24 24">
          <path
            fill="#006CFF"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5 2.5h14A3.5 3.5 0 0 1 22.5 6v9a3.5 3.5 0 0 1-3.5 3.5h-5.9l-5.35 4.34A.75.75 0 0 1 6.5 22.26V18.5H5A3.5 3.5 0 0 1 1.5 15V6A3.5 3.5 0 0 1 5 2.5Zm8.8 3.7-5 6.4h2.6l-1.2 4.2 5-6.4h-2.6l1.2-4.2Z"
          />
        </svg>
        <span style={{ color: "#f5f5f5", fontSize: 96, fontWeight: 700, marginTop: 40 }}>
          Fraude
        </span>
      </div>
    ),
    size,
  );
}
