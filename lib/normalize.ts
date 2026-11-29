import {
  CATEGORIES,
  type Category,
  type ManifestEntry,
  type Skill,
  type SkillFile,
  type SkillMeta,
  type TriggerEvals,
} from "./types";

/** Only public entries ever reach the site. */
export function publicEntries(manifest: { skills: ManifestEntry[] }): ManifestEntry[] {
  return manifest.skills.filter((s) => s.visibility === "public");
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && v.trim() !== "") : [];
}

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

export function normalizeMeta(raw: unknown, name: string): SkillMeta {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const category = str(r.category) as Category;
  return {
    name: str(r.name, name) || name,
    title: str(r.title) || name,
    tagline: str(r.tagline),
    category: CATEGORIES.includes(category) ? category : "meta",
    version: str(r.version) || "0.0.0",
    harnesses: strings(r.harnesses),
    requires: strings(r.requires),
    works_with: strings(r.works_with).filter((w) => w !== name),
    triggers: strings(r.triggers),
  };
}

export function normalizeEvals(raw: unknown): TriggerEvals {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return { should_trigger: strings(r.should_trigger), should_not_trigger: strings(r.should_not_trigger) };
}

function unquote(v: string): string {
  const t = v.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1).replace(/\\"/g, '"');
  }
  return t;
}

/**
 * Splits SKILL.md into frontmatter and body. Handles the YAML subset skills use:
 * `key: value`, quoted values, and folded/literal blocks (`>` / `|`).
 */
export function parseFrontmatter(src: string): { data: Record<string, string>; body: string } {
  const text = src.replace(/^﻿/, "").replace(/\r\n/g, "\n");
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(text);
  if (!m) return { data: {}, body: text };
  const data: Record<string, string> = {};
  const lines = m[1].split("\n");
  for (let i = 0; i < lines.length; i++) {
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(lines[i]);
    if (!kv) continue;
    const [, key, rest] = kv;
    if (/^[>|][-+]?$/.test(rest.trim())) {
      const folded = rest.trim().startsWith(">");
      const block: string[] = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || lines[i + 1] === "")) {
        block.push(lines[++i].trim());
      }
      data[key] = folded ? block.join(" ").replace(/\s+/g, " ").trim() : block.join("\n").trim();
    } else {
      data[key] = unquote(rest);
    }
  }
  return { data, body: text.slice(m[0].length) };
}

/** Files under the skill folder worth showing; sorted SKILL.md first, then folders, then by path. */
export function sortFiles(files: SkillFile[]): SkillFile[] {
  const rank = (p: string) => (p === "SKILL.md" ? 0 : p.includes("/") ? 2 : 1);
  return [...files].sort((a, b) => rank(a.path) - rank(b.path) || a.path.localeCompare(b.path));
}

const TEXT_EXT = /\.(md|mdx|txt|py|js|mjs|cjs|ts|tsx|jsx|json|toml|ya?ml|sh|bash|zsh|css|html|svg|ini|cfg|sql|rb|go|rs)$/i;
export const MAX_FILE_BYTES = 256 * 1024;

export function isTextPath(path: string): boolean {
  return TEXT_EXT.test(path) || !/\.[^/]+$/.test(path.split("/").pop() ?? "");
}

export interface RawSkillParts {
  entry: ManifestEntry;
  skillJson: unknown;
  triggersJson: unknown;
  skillMd: string;
  readme: string;
  changelog: string;
  files: SkillFile[];
  commit: { sha: string; date: string };
}

export function buildSkill(parts: RawSkillParts): Skill {
  const { entry } = parts;
  const meta = normalizeMeta(parts.skillJson, entry.name);
  const { data, body } = parseFrontmatter(parts.skillMd);
  return {
    name: entry.name,
    repo: entry.repo,
    path: entry.path,
    meta,
    evals: normalizeEvals(parts.triggersJson),
    frontmatter: data,
    body,
    description: data.description ?? meta.tagline,
    readme: parts.readme,
    changelog: parts.changelog,
    files: sortFiles(parts.files),
    commit: parts.commit,
  };
}

/** Drops works_with links that point at skills not on the site (private or unknown). */
export function pruneLinks(skills: Skill[]): Skill[] {
  const names = new Set(skills.map((s) => s.name));
  return skills.map((s) => ({
    ...s,
    meta: { ...s.meta, works_with: s.meta.works_with.filter((w) => names.has(w)) },
  }));
}
