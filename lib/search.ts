import type { Skill } from "./types";
import type { ScoreInput } from "./score";

export interface SearchItem {
  kind: "skill" | "trigger" | "file" | "page";
  label: string;
  detail: string;
  href: string;
}

/** Small, serialisable index for the client: skills, their triggers and their files. */
export function buildSearchIndex(skills: Skill[]): SearchItem[] {
  const items: SearchItem[] = [
    { kind: "page", label: "Trigger tester", detail: "Which skill would load for a request", href: "/try" },
    { kind: "page", label: "Conventions", detail: "The standard every skill repo follows", href: "/docs/conventions" },
  ];
  for (const s of skills) {
    items.push({ kind: "skill", label: s.meta.title, detail: s.meta.tagline, href: `/skills/${s.name}` });
    for (const t of s.meta.triggers) {
      items.push({ kind: "trigger", label: t, detail: s.meta.title, href: `/skills/${s.name}#triggers` });
    }
    for (const f of s.files) {
      items.push({ kind: "file", label: `${s.name}/${f.path}`, detail: s.meta.title, href: fileHref(s.name, f.path) });
    }
  }
  return items;
}

/**
 * The file path for a `[...path]` route. generateStaticParams returns the raw path
 * segments; Next (16.4) percent-encodes them and hands the page the encoded form, both
 * at build and at request time, so each segment is decoded exactly once here (a literal
 * `%41` in a filename arrives as `%2541` and comes back as `%41`). A segment that is
 * not valid percent-encoding is kept as-is instead of throwing.
 */
export function filePathFromParams(parts: string[]): string {
  return parts
    .map((p) => {
      try {
        return decodeURIComponent(p);
      } catch {
        return p;
      }
    })
    .join("/");
}

/** Link to a file in the browser; each segment is percent-encoded once, as Next encodes the static params. */
export function fileHref(name: string, path: string): string {
  return `/skills/${name}/files/${path.split("/").map(encodeURIComponent).join("/")}`;
}

export function searchItems(items: SearchItem[], query: string, limit = 12): SearchItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items.filter((i) => i.kind === "skill" || i.kind === "page").slice(0, limit);
  const terms = q.split(/\s+/);
  const scored: { item: SearchItem; score: number }[] = [];
  for (const item of items) {
    const label = item.label.toLowerCase();
    const hay = `${label} ${item.detail.toLowerCase()}`;
    if (!terms.every((t) => hay.includes(t))) continue;
    let score = 0;
    if (label === q) score += 10;
    if (label.startsWith(q)) score += 6;
    if (label.includes(q)) score += 3;
    for (const t of terms) if (label.includes(t)) score += 1;
    score += { skill: 3, page: 2, trigger: 1, file: 0 }[item.kind];
    scored.push({ item, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label))
    .slice(0, limit)
    .map((s) => s.item);
}

export function toScoreInput(s: Skill): ScoreInput {
  return {
    name: s.name,
    title: s.meta.title,
    description: s.description,
    triggers: s.meta.triggers,
    should_trigger: s.evals.should_trigger,
    should_not_trigger: s.evals.should_not_trigger,
  };
}
