import { groupByCategory } from "@/lib/catalog";
import { CATEGORY_BLURB, CATEGORY_LABEL } from "@/lib/labels";
import type { Skill } from "@/lib/types";
import { SkillCard } from "./skill-card";

export function CatalogGrid({ skills }: { skills: Skill[] }) {
  return (
    <div>
      {groupByCategory(skills).map((g) => (
        <section key={g.category} className="category" aria-labelledby={`cat-${g.category}`}>
          <div>
            <h3 id={`cat-${g.category}`}>{CATEGORY_LABEL[g.category]}</h3>
            <p className="blurb">{CATEGORY_BLURB[g.category]}</p>
          </div>
          <ul className="cards">
            {g.skills.map((s) => (
              <li key={s.name}>
                <SkillCard skill={s} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
