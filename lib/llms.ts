import { CATEGORY_LABEL, harnessLabel } from "./labels";
import { hubCommand } from "./install";
import { SITE_DESCRIPTION, absolute } from "./site";
import type { Skill } from "./types";

export function llmsTxt(skills: Skill[]): string {
  const lines = [
    "# dxbh skills",
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "Each skill is a folder with a SKILL.md, in its own repo dxbh0517/skill-<name>. Install one with",
    "`npx skills add dxbh0517/skill-<name>` or every skill with:",
    "",
    "```bash",
    hubCommand(),
    "```",
    "",
    "## Skills",
    "",
    ...skills.map(
      (s) =>
        `- [${s.meta.title}](${absolute(`/skills/${s.name}`)}): ${s.meta.tagline} (${CATEGORY_LABEL[s.meta.category]}; repo https://github.com/${s.repo})`,
    ),
    "",
    "## Docs",
    "",
    `- [Conventions](${absolute("/docs/conventions")}): the layout, skill.json, trigger evals and CI every skill repo follows`,
    `- [Trigger tester](${absolute("/try")}): heuristic preview of which skill a request would load`,
    "",
    "## Optional",
    "",
    `- [llms-full.txt](${absolute("/llms-full.txt")}): every SKILL.md in full`,
    "",
  ];
  return lines.join("\n");
}

export function llmsFullTxt(skills: Skill[]): string {
  const parts = skills.map((s) =>
    [
      `# ${s.meta.title} (${s.name})`,
      "",
      `Source: https://github.com/${s.repo}/blob/${s.commit.sha}/${s.path}/SKILL.md`,
      `Version: ${s.meta.version}. Works in: ${s.meta.harnesses.map(harnessLabel).join(", ")}.`,
      `Install: npx skills add ${s.repo}`,
      "",
      s.files.find((f) => f.path === "SKILL.md")?.content?.trim() ?? s.body.trim(),
      "",
    ].join("\n"),
  );
  return [`# dxbh skills: every SKILL.md`, "", `> ${SITE_DESCRIPTION}`, "", ...parts].join("\n\n---\n\n");
}
