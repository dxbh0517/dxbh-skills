import { getSkills } from "@/lib/catalog";
import { OG_SIZE, ogImage } from "@/lib/og";
import { countWord } from "@/lib/words";

export const alt = "dxbh skills: agent skills that hand off to each other";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  const n = getSkills().length;
  return ogImage({
    kicker: "dxbh skills",
    title: "Agent skills, patched together.",
    subtitle: `${countWord(n)} SKILL.md skills for Claude Code, Codex, Cursor and T3 Code.`,
  });
}
