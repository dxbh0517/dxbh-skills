import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

// Literal colours are fine here: Satori renders outside the page's CSS. They mirror the dark tokens.
export const C = { paper: "#121a20", panel: "#1a242c", ink: "#e8edef", muted: "#a3afb8", rule: "#2c3a44", cord: "#566673", amber: "#f2b33d", tile: "#1d2731", jack: "#e3e9ec", cordMark: "#8a99a6" };

function Jacks({ lit }: { lit: number }) {
  const ys = [70, 150, 230, 310, 390];
  return (
    <svg width="300" height="460" viewBox="0 0 300 460">
      <path d={`M 60 ${ys[0]} C 260 ${ys[0]} 260 ${ys[3]} 60 ${ys[3]}`} fill="none" stroke={C.cord} strokeWidth="6" />
      <path d={`M 60 ${ys[1]} C 160 ${ys[1]} 160 ${ys[2]} 60 ${ys[2]}`} fill="none" stroke={C.cord} strokeWidth="6" />
      <path
        d={`M 60 ${ys[lit]} C 220 ${ys[lit]} 220 ${ys[4]} 60 ${ys[4]}`}
        fill="none"
        stroke={C.amber}
        strokeWidth="8"
        strokeLinecap="round"
      />
      {ys.map((y) => (
        <circle key={y} cx="60" cy={y} r="18" fill={C.paper} stroke={C.muted} strokeWidth="4" />
      ))}
    </svg>
  );
}

export function ogImage({ title, subtitle, kicker }: { title: string; subtitle: string; kicker: string }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: C.paper, color: C.ink, padding: 72 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, paddingRight: 40 }}>
          <div style={{ display: "flex", fontSize: 28, color: C.muted }}>{kicker}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: title.length > 24 ? 72 : 96, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2 }}>{title}</div>
            <div style={{ marginTop: 28, fontSize: 32, lineHeight: 1.35, color: C.muted, maxWidth: 760 }}>{subtitle}</div>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: C.amber }}>skills.dxbh.dev</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", borderLeft: `2px solid ${C.rule}`, paddingLeft: 24 }}>
          <Jacks lit={title.length % 3} />
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
