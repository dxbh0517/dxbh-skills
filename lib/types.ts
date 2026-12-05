export const CATEGORIES = [
  "orchestration",
  "pr-flow",
  "review",
  "design",
  "qa",
  "setup",
  "ops",
  "content",
  "meta",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const HARNESSES = ["claude-code", "codex", "cursor", "t3-code"] as const;
export type Harness = (typeof HARNESSES)[number];

/** One row of skills.json at the repo root. */
export interface ManifestEntry {
  name: string;
  repo: string;
  path: string;
  visibility: "public" | "private";
}

/** skill.json in each skill repo. */
export interface SkillMeta {
  name: string;
  title: string;
  tagline: string;
  category: Category;
  version: string;
  harnesses: string[];
  requires: string[];
  works_with: string[];
  triggers: string[];
}

export interface TriggerEvals {
  should_trigger: string[];
  should_not_trigger: string[];
}

export interface SkillFile {
  /** Path relative to the skill folder, e.g. "references/briefs.md". */
  path: string;
  size: number;
  /** Text content, or null when the file is binary or too large to show. */
  content: string | null;
}

export interface Skill {
  name: string;
  repo: string;
  /** Folder inside the repo, e.g. "skills/ship". */
  path: string;
  meta: SkillMeta;
  evals: TriggerEvals;
  /** SKILL.md frontmatter as key/value pairs. */
  frontmatter: Record<string, string>;
  /** SKILL.md without its frontmatter. */
  body: string;
  description: string;
  readme: string;
  changelog: string;
  files: SkillFile[];
  commit: { sha: string; date: string };
}

export interface Catalog {
  generatedAt: string;
  source: "github" | "offline";
  skills: Skill[];
}
