import { ImageResponse } from "next/og";

// iOS ignores SVG favicons, so this one has to be a raster. Generated from the
// same path data as app/icon.svg rather than committed as a PNG.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#080808",
        }}
      >
        <svg width="124" height="124" viewBox="0 0 24 24">
          <path
            fill="#9184d9"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5 2.5h14A3.5 3.5 0 0 1 22.5 6v9a3.5 3.5 0 0 1-3.5 3.5h-5.9l-5.35 4.34A.75.75 0 0 1 6.5 22.26V18.5H5A3.5 3.5 0 0 1 1.5 15V6A3.5 3.5 0 0 1 5 2.5Zm8.8 3.7-5 6.4h2.6l-1.2 4.2 5-6.4h-2.6l1.2-4.2Z"
          />
        </svg>
      </div>
    ),
    size,
  );
}
