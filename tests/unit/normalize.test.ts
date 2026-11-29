import { describe, expect, it } from "vitest";
import { buildSkill, isTextPath, normalizeMeta, parseFrontmatter, pruneLinks, publicEntries, sortFiles } from "@/lib/normalize";
import type { ManifestEntry } from "@/lib/types";

const entry = (name: string, visibility: "public" | "private" = "public"): ManifestEntry => ({
  name,
  repo: `dxbh0517/skill-${name}`,
  path: `skills/${name}`,
  visibility,
});

describe("publicEntries", () => {
  it("drops private skills", () => {
    const out = publicEntries({ skills: [entry("ship"), entry("secret", "private"), entry("council")] });
    expect(out.map((e) => e.name)).toEqual(["ship", "council"]);
  });
});

describe("parseFrontmatter", () => {
  it("reads plain and quoted values and strips the block", () => {
    const { data, body } = parseFrontmatter('---\nname: ship\ndescription: "Ship it: PR, merge"\n---\n\n# Ship\n');
    expect(data).toEqual({ name: "ship", description: "Ship it: PR, merge" });
    expect(body.trim()).toBe("# Ship");
  });

  it("folds > blocks and keeps | blocks", () => {
    const src = "---\nname: x\ndescription: >\n  one\n  two\nnotes: |\n  a\n  b\n---\nbody";
    const { data } = parseFrontmatter(src);
    expect(data.description).toBe("one two");
    expect(data.notes).toBe("a\nb");
  });

  it("returns the text unchanged without frontmatter", () => {
    expect(parseFrontmatter("# Title").body).toBe("# Title");
  });
});

describe("normalizeMeta", () => {
  it("fills defaults, rejects unknown categories and self links", () => {
    const m = normalizeMeta({ title: "Ship", category: "nonsense", works_with: ["ship", "council", 3], triggers: ["ship it", ""] }, "ship");
    expect(m.category).toBe("meta");
    expect(m.works_with).toEqual(["council"]);
    expect(m.triggers).toEqual(["ship it"]);
    expect(m.version).toBe("0.0.0");
  });

  it("survives garbage", () => {
    expect(normalizeMeta(null, "x").title).toBe("x");
  });
});

describe("files", () => {
  it("puts SKILL.md first, then top-level files, then nested", () => {
    const out = sortFiles([
      { path: "scripts/a.py", size: 1, content: "" },
      { path: "README.txt", size: 1, content: "" },
      { path: "SKILL.md", size: 1, content: "" },
      { path: "references/b.md", size: 1, content: "" },
    ]);
    expect(out.map((f) => f.path)).toEqual(["SKILL.md", "README.txt", "references/b.md", "scripts/a.py"]);
  });

  it("treats code and extensionless files as text, images as binary", () => {
    expect(isTextPath("scripts/run.mjs")).toBe(true);
    expect(isTextPath("scripts/Makefile")).toBe(true);
    expect(isTextPath("assets/shot.png")).toBe(false);
  });
});

describe("buildSkill + pruneLinks", () => {
  it("uses the frontmatter description and drops links to skills not on the site", () => {
    const skill = buildSkill({
      entry: entry("ship"),
      skillJson: { title: "Ship", category: "pr-flow", works_with: ["council", "private-one"] },
      triggersJson: { should_trigger: ["ship it"], should_not_trigger: ["review this"] },
      skillMd: "---\nname: ship\ndescription: Ships things\n---\n# Ship",
      readme: "",
      changelog: "",
      files: [{ path: "SKILL.md", size: 10, content: "x" }],
      commit: { sha: "abc", date: "2026-11-28T00:00:00Z" },
    });
    expect(skill.description).toBe("Ships things");
    expect(skill.evals.should_not_trigger).toEqual(["review this"]);
    const council = { ...skill, name: "council", meta: { ...skill.meta, name: "council", works_with: [] } };
    const [pruned] = pruneLinks([skill, council]);
    expect(pruned.meta.works_with).toEqual(["council"]);
  });
});
