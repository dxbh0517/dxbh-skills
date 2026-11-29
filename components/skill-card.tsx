import Link from "next/link";
import { harnessLabel } from "@/lib/labels";
import type { Skill } from "@/lib/types";

export function SkillCard({ skill, headingLevel = 4 }: { skill: Skill; headingLevel?: 3 | 4 }) {
  const H = `h${headingLevel}` as "h3" | "h4";
  return (
    <article className="card" data-skill={skill.name}>
      <div className="card-top">
        <H>
          <Link href={`/skills/${skill.name}`} className="card-link">
            {skill.meta.title}
          </Link>
        </H>
        <span className="version">v{skill.meta.version}</span>
      </div>
      <p className="tagline">{skill.meta.tagline}</p>
      <ul className="chips" aria-label="Works in">
        {skill.meta.harnesses.map((h) => (
          <li key={h} className="chip">
            {harnessLabel(h)}
          </li>
        ))}
      </ul>
      <ul className="triggers-inline" aria-label="Say">
        {skill.meta.triggers.slice(0, 2).map((t) => (
          <li key={t} className="phrase">
            {t}
          </li>
        ))}
      </ul>
    </article>
  );
}
