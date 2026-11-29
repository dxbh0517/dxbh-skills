"use client";

import Link from "next/link";
import { useState } from "react";
import type { GraphLayout } from "@/lib/graph";
import { CATEGORY_LABEL } from "@/lib/labels";

/**
 * The workflow graph: one jack per skill, one cord per works_with link. Pointer or
 * keyboard focus on a skill lights its cords. Laid out at build time (lib/graph.ts).
 */
export function PatchPanel({ layout, edgeText, highlight }: { layout: GraphLayout; edgeText: string[]; highlight?: string }) {
  const [hover, setHover] = useState<string | null>(null);
  const active = hover ?? highlight ?? null;
  const linked = new Set<string>();
  if (active) {
    linked.add(active);
    for (const e of layout.edges) {
      if (e.a === active) linked.add(e.b);
      if (e.b === active) linked.add(e.a);
    }
  }
  const rowTop = (y: number) => y - layout.rowHeight / 2;

  return (
    <figure className="panel-figure">
      <div className="panel-frame">
        <svg
          className={`panel-svg${active ? " has-active" : ""}`}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          role="group"
          aria-label="Workflow graph: which skills hand off to which"
          onMouseLeave={() => setHover(null)}
        >
          {layout.nodes.slice(1).map((n) => (
            <line key={`r-${n.name}`} className="row-rule" x1={0} x2={layout.jackX - 14} y1={rowTop(n.y)} y2={rowTop(n.y)} aria-hidden="true" />
          ))}
          <g aria-hidden="true">
            {layout.edges.map((e) => (
              <path
                key={`${e.a}-${e.b}`}
                d={e.d}
                className={`cord${e.mutual ? " mutual" : ""}${active && (e.a === active || e.b === active) ? " on" : ""}`}
                data-edge={`${e.a}:${e.b}`}
              />
            ))}
          </g>
          {layout.nodes.map((n) => (
            <Link
              key={n.name}
              href={`/skills/${n.name}`}
              className={`node${active && linked.has(n.name) ? " on" : ""}`}
              aria-label={`${n.title}, ${CATEGORY_LABEL[n.category]}`}
              data-node={n.name}
              onMouseEnter={() => setHover(n.name)}
              onFocus={() => setHover(n.name)}
              onBlur={() => setHover(null)}
            >
              <rect className="hit" x={0} y={rowTop(n.y) + 3} width={layout.jackX + 12} height={layout.rowHeight - 6} rx={4} />
              <text className="cat" x={8} y={n.y - 6}>
                {CATEGORY_LABEL[n.category]}
              </text>
              <text className="title" x={8} y={n.y + 13}>
                {n.title}
              </text>
              <circle className="jack" cx={layout.jackX} cy={n.y} r={7} />
              <circle className="jack-core" cx={layout.jackX} cy={n.y} r={2.5} />
            </Link>
          ))}
        </svg>
      </div>
      <figcaption className="panel-caption">
        <span>
          Each cord is a <code>works_with</code> link in a skill’s <code>skill.json</code>.
        </span>
      </figcaption>
      <details className="edge-list">
        <summary>The {edgeText.length} links as a list</summary>
        <ul>
          {edgeText.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </details>
    </figure>
  );
}
