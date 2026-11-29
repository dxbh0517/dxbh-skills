import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = "dxbh skill repo conventions";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    kicker: "dxbh skills / docs",
    title: "Skill repo conventions",
    subtitle: "Layout, skill.json, trigger evals, harness fallbacks and CI for every skill repo.",
  });
}
