import { describe, expect, it } from "vitest";
import { COMPACT, describeEdges, layoutGraph, mostConnected, ROW_HEIGHT, type GraphInput } from "@/lib/graph";

const input: GraphInput[] = [
  { name: "ship", title: "Ship", category: "pr-flow", works_with: ["pr-triage", "council", "ghost"] },
  { name: "council", title: "Council", category: "review", works_with: ["ship"] },
  { name: "signalbox", title: "Signalbox", category: "orchestration", works_with: ["ship"] },
  { name: "pr-triage", title: "PR Triage", category: "pr-flow", works_with: [] },
];

describe("layoutGraph", () => {
  it("orders rows by category, then degree, then name", () => {
    const g = layoutGraph(input);
    expect(g.nodes.map((n) => n.name)).toEqual(["signalbox", "ship", "pr-triage", "council"]);
    expect(g.nodes[1].y - g.nodes[0].y).toBe(ROW_HEIGHT);
  });

  it("dedupes links, marks mutual ones and ignores unknown skills", () => {
    const g = layoutGraph(input);
    const keys = g.edges.map((e) => `${e.a}-${e.b}${e.mutual ? "*" : ""}`);
    expect(keys.sort()).toEqual(["ship-council*", "ship-pr-triage", "signalbox-ship"].sort());
  });

  it("is deterministic regardless of input order", () => {
    expect(layoutGraph([...input].reverse())).toEqual(layoutGraph(input));
  });

  it("keeps every cord inside the viewBox", () => {
    const g = layoutGraph(input);
    for (const e of g.edges) {
      const xs = e.d.match(/-?\d+(\.\d+)?/g)!.map(Number).filter((_, i) => i % 2 === 0);
      // Control points may sit past the edge; the curve itself peaks at 3/4 of them.
      const peak = g.jackX + (Math.max(...xs) - g.jackX) * 0.75;
      expect(peak).toBeLessThanOrEqual(g.width);
    }
    expect(g.height).toBeGreaterThan(g.nodes[g.nodes.length - 1].y);
  });

  it("lays out a narrower compact panel with the same rows and cords", () => {
    const wide = layoutGraph(input);
    const compact = layoutGraph(input, COMPACT);
    expect(compact.nodes.map((n) => n.name)).toEqual(wide.nodes.map((n) => n.name));
    expect(compact.edges.map((e) => e.a + e.b)).toEqual(wide.edges.map((e) => e.a + e.b));
    expect(compact.width).toBeLessThan(wide.width);
    expect(compact.rowHeight).toBe(COMPACT.rowHeight);
  });

  it("picks the most connected skill to light by default", () => {
    expect(mostConnected(layoutGraph(input))).toBe("ship");
  });

  it("describes every link in words", () => {
    const g = layoutGraph(input);
    const text = describeEdges(g, { ship: "Ship", council: "Council", signalbox: "Signalbox", "pr-triage": "PR Triage" });
    expect(text).toContain("Ship and Council, both ways");
    expect(text).toHaveLength(g.edges.length);
  });
});
