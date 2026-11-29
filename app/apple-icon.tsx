import { ImageResponse } from "next/og";
import { C } from "@/lib/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Same mark as public/logo.svg, drawn at touch-icon size on a full-bleed tile.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: C.tile }}>
        <svg width="180" height="180" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M11 8.5 C 27 8.5 27 23.5 11 23.5" fill="none" stroke={C.amber} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M11 16 C 17 16 17 23.5 11 23.5" fill="none" stroke={C.cordMark} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="11" cy="8.5" r="3" fill={C.jack} />
          <circle cx="11" cy="16" r="3" fill={C.jack} />
          <circle cx="11" cy="23.5" r="3" fill={C.jack} />
          <circle cx="11" cy="8.5" r="1.2" fill={C.tile} />
          <circle cx="11" cy="16" r="1.2" fill={C.tile} />
          <circle cx="11" cy="23.5" r="1.2" fill={C.tile} />
        </svg>
      </div>
    ),
    size,
  );
}
