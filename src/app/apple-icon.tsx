import { ImageResponse } from "next/og";

// The home screen icon: the same dots and tile as icon.svg, as a PNG
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#151618" }}>
      <svg width="180" height="180" viewBox="0 0 32 32">
        <circle cx="11" cy="12" r="6" fill="#0d407f" />
        <circle cx="21" cy="12" r="6" fill="#9a1115" />
        <circle cx="16" cy="21" r="6" fill="#c39e5a" />
      </svg>
    </div>,
    size,
  );
}
