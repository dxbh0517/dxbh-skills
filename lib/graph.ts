import { CATEGORIES, type Category } from "./types";

export interface GraphInput {
  name: string;
  title: string;
  category: Category;
  works_with: string[];
}

export interface GraphNode {
  name: string;
  title: string;
  category: Category;
  index: number;
  y: number;
}

export interface GraphEdge {
  a: string;
  b: string;
  /** Both skills list each other in works_with. */
  mutual: boolean;
  d: string;
}

export interface GraphLayout {
  width: number;
  height: number;
  jackX: number;
  rowHeight: number;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export const ROW_HEIGHT = 56;

export interface LayoutMetrics {
  rowHeight: number;
  padY: number;
  jackX: number;
  arcBase: number;
  arcStep: number;
}

export const WIDE: LayoutMetrics = { rowHeight: ROW_HEIGHT, padY: 28, jackX: 196, arcBase: 22, arcStep: 20 };
/** Phone panel: tighter rows and arcs so the viewBox renders near 1:1 or larger, and labels stay at least 12px. */
export const COMPACT: LayoutMetrics = { rowHeight: 48, padY: 24, jackX: 150, arcBase: 14, arcStep: 11 };

/**
 * Lays skills out as a patch panel: one row per skill (grouped by category, then by
 * how connected it is, then by name) with each works_with link drawn as a cord looping
 * out to the right. Pure and deterministic, so the SVG is identical on every build.
 */
export function layoutGraph(input: GraphInput[], m: LayoutMetrics = WIDE): GraphLayout {
  const { rowHeight: ROW, padY: PAD_Y, jackX: JACK_X, arcBase: ARC_BASE, arcStep: ARC_STEP } = m;
  const names = new Set(input.map((s) => s.name));
  const degree = new Map<string, number>();
  const pairs = new Map<string, { a: string; b: string; count: number }>();

  for (const s of input) {
    for (const w of s.works_with) {
      if (!names.has(w) || w === s.name) continue;
      const [a, b] = [s.name, w].sort();
      const key = `${a}\u0000${b}`;
      const p = pairs.get(key) ?? { a, b, count: 0 };
      p.count++;
      pairs.set(key, p);
    }
  }
  for (const p of pairs.values()) {
    degree.set(p.a, (degree.get(p.a) ?? 0) + 1);
    degree.set(p.b, (degree.get(p.b) ?? 0) + 1);
  }

  const order = [...input].sort(
    (x, y) =>
      CATEGORIES.indexOf(x.category) - CATEGORIES.indexOf(y.category) ||
      (degree.get(y.name) ?? 0) - (degree.get(x.name) ?? 0) ||
      x.name.localeCompare(y.name),
  );

  const nodes: GraphNode[] = order.map((s, index) => ({
    name: s.name,
    title: s.title,
    category: s.category,
    index,
    y: PAD_Y + index * ROW,
  }));
  const at = new Map(nodes.map((n) => [n.name, n]));

  const edges: GraphEdge[] = [...pairs.values()]
    .map((p) => {
      const [top, bottom] = [at.get(p.a)!, at.get(p.b)!].sort((m, n) => m.index - n.index);
      const span = bottom.index - top.index;
      const reach = JACK_X + ARC_BASE + span * ARC_STEP;
      const d = `M ${JACK_X} ${top.y} C ${reach} ${top.y} ${reach} ${bottom.y} ${JACK_X} ${bottom.y}`;
      return { a: top.name, b: bottom.name, mutual: p.count > 1, d, span };
    })
    .sort((m, n) => m.span - n.span || m.a.localeCompare(n.a) || m.b.localeCompare(n.b))
    .map(({ a, b, mutual, d }) => ({ a, b, mutual, d }));

  const maxSpan = Math.max(1, nodes.length - 1);
  // A cubic with both control points at `reach` peaks at 3/4 of the way out.
  const width = Math.ceil(JACK_X + (ARC_BASE + maxSpan * ARC_STEP) * 0.75 + 16);
  const height = PAD_Y * 2 + (nodes.length - 1) * ROW;
  return { width, height, jackX: JACK_X, rowHeight: ROW, nodes, edges };
}

/** The skill with the most cords (ties broken by row order): the panel's default lit skill. */
export function mostConnected(layout: GraphLayout): string | undefined {
  const deg = new Map<string, number>();
  for (const e of layout.edges) {
    deg.set(e.a, (deg.get(e.a) ?? 0) + 1);
    deg.set(e.b, (deg.get(e.b) ?? 0) + 1);
  }
  let best: string | undefined;
  for (const n of layout.nodes) if (best === undefined || (deg.get(n.name) ?? 0) > (deg.get(best) ?? 0)) best = n.name;
  return best;
}

/** Plain-language list of the links, for the graph's text alternative. */
export function describeEdges(layout: GraphLayout, titles: Record<string, string>): string[] {
  return layout.edges.map(
    (e) => `${titles[e.a] ?? e.a} ${e.mutual ? "and" : "with"} ${titles[e.b] ?? e.b}${e.mutual ? ", both ways" : ""}`,
  );
}
