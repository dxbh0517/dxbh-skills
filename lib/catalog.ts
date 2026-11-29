import "server-only";
import catalogJson from "@/content/generated/catalog.json";
import { CATEGORIES, type Catalog, type Category, type Skill } from "./types";

const catalog = catalogJson as unknown as Catalog;

export function getCatalog(): Catalog {
  return catalog;
}

export function getSkills(): Skill[] {
  return catalog.skills;
}

export function getSkill(name: string): Skill | undefined {
  return catalog.skills.find((s) => s.name === name);
}

export function groupByCategory(skills: Skill[]): { category: Category; skills: Skill[] }[] {
  return CATEGORIES.map((category) => ({
    category,
    skills: skills.filter((s) => s.meta.category === category),
  })).filter((g) => g.skills.length > 0);
}
