import type { Metadata } from "next";
import { CatalogGrid } from "@/components/catalog-grid";
import { getSkills } from "@/lib/catalog";
import { countWord } from "@/lib/words";

export const metadata: Metadata = {
  title: "Skills",
  description: "Every public dxbh agent skill, grouped by the job it does.",
  alternates: { canonical: "/skills" },
};

export default function SkillsIndex() {
  const skills = getSkills();
  return (
    <div className="container">
      <header className="page-head">
        <h1>{countWord(skills.length)} skills</h1>
        <p className="lede">Grouped by the job they do. Each one is its own repo, installable on its own.</p>
      </header>
      <CatalogGrid skills={skills} />
    </div>
  );
}
