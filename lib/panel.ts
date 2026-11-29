import { COMPACT, describeEdges, layoutGraph, mostConnected } from "./graph";
import type { Skill } from "./types";

export function panelFor(skills: Skill[]) {
  const input = skills.map((s) => ({ name: s.name, title: s.meta.title, category: s.meta.category, works_with: s.meta.works_with }));
  const layout = layoutGraph(input);
  const compact = layoutGraph(input, COMPACT);
  const titles = Object.fromEntries(skills.map((s) => [s.name, s.meta.title]));
  return { layout, compact, hub: mostConnected(layout), edgeText: describeEdges(layout, titles) };
}

/** A few real should-trigger prompts, one per skill, for the tester's example buttons. */
export function examplePrompts(skills: Skill[], n = 4): string[] {
  return skills
    .map((s) => s.evals.should_trigger.find((p) => p.length <= 48))
    .filter((p): p is string => !!p)
    .slice(0, n);
}
