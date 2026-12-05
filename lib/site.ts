export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://skills.dxbh.dev").replace(/\/$/, "");
export const SITE_NAME = "dxbh skills";
export const HUB_GITHUB = "https://github.com/dxbh0517/dxbh-skills";
export const SITE_DESCRIPTION =
  "Agent skills for Claude Code, Codex, Cursor and T3 Code that orchestrate models, ship pull requests, review work, check UI, set up new projects and keep environments apart.";

export function absolute(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
