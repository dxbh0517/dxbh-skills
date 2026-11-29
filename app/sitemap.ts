import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { fileHref } from "@/lib/search";
import { absolute } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const { skills, generatedAt } = getCatalog();
  const newest = skills.map((s) => s.commit.date).sort().pop() ?? generatedAt;
  return [
    { url: absolute("/"), lastModified: newest, changeFrequency: "weekly", priority: 1 },
    { url: absolute("/skills"), lastModified: newest, changeFrequency: "weekly", priority: 0.9 },
    { url: absolute("/try"), changeFrequency: "monthly", priority: 0.6 },
    { url: absolute("/docs/conventions"), changeFrequency: "monthly", priority: 0.5 },
    ...skills.map((s) => ({
      url: absolute(`/skills/${s.name}`),
      lastModified: s.commit.date,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...skills.flatMap((s) =>
      s.files.map((f) => ({ url: absolute(fileHref(s.name, f.path)), lastModified: s.commit.date, priority: 0.3 })),
    ),
  ];
}
