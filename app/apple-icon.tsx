import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Same mark as public/logo.svg (dxbh.dev tile and "D" with the "S" tag and patch cord), light colours on an
// opaque background because iOS fills transparent touch icons with black.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8fbfe" }}>
        <svg width="140" height="140" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M7 0H29a3 3 0 0 1 3 3V17L17 32H3a3 3 0 0 1-3-3V7Z" fill="#0462d3" />
          <path fillRule="evenodd" d="M6.5 5.5H15.5L21 11V18L15.5 23.5H6.5ZM10 9V20H14L17.5 16.5V12.5L14 9Z" fill="#f8fbfe" />
          <path d="M26.5 26H31.5V27H26.5V28H30.5L31.5 29V30L30.5 31H25.5V30H30.5V29H26.5L25.5 28V27Z" fill="#0462d3" />
          <path d="M8.25 7.25H14.75L19.25 11.75V17.25L14.75 21.75H8.25" fill="none" stroke="#d98b16" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx="8.25" cy="7.25" r="1.55" fill="#d98b16" />
          <circle cx="8.25" cy="21.75" r="1.55" fill="#d98b16" />
          <circle cx="8.25" cy="7.25" r="0.6" fill="#0462d3" />
          <circle cx="8.25" cy="21.75" r="0.6" fill="#0462d3" />
        </svg>
      </div>
    ),
    size,
  );
}
