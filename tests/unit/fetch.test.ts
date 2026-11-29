// @vitest-environment node
import { mkdir, mkdtemp, readdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { collect, offline, safeJoin, snapshot, type Source } from "@/scripts/fetch-skills";

async function fixture(): Promise<string> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "dxbh-fixture-"));
  const repo = path.join(dir, "skill-demo");
  await mkdir(path.join(repo, "skills/demo/scripts"), { recursive: true });
  await mkdir(path.join(repo, "evals"), { recursive: true });
  await writeFile(path.join(repo, ".commit.json"), JSON.stringify({ sha: "deadbeef", date: "2026-11-28T10:00:00Z" }));
  await writeFile(
    path.join(repo, "skill.json"),
    JSON.stringify({ name: "demo", title: "Demo", tagline: "A demo.", category: "qa", version: "1.2.3", works_with: ["ship"], triggers: ["demo it"] }),
  );
  await writeFile(path.join(repo, "evals/triggers.json"), JSON.stringify({ should_trigger: ["demo this"], should_not_trigger: ["ship this"] }));
  await writeFile(path.join(repo, "README.md"), "# Demo\n");
  await writeFile(path.join(repo, "CHANGELOG.md"), "# Changelog\n\n## [1.2.3]\n");
  await writeFile(path.join(repo, "skills/demo/SKILL.md"), "---\nname: demo\ndescription: Demo skill\n---\n# Demo\n");
  await writeFile(path.join(repo, "skills/demo/scripts/run.py"), "print('hi')\n");
  await writeFile(path.join(repo, "skills/demo/scripts/logo.png"), "\x89PNG");
  return dir;
}

describe("collect (offline source)", () => {
  it("reads metadata, evals, SKILL.md and the skill folder tree", async () => {
    const dir = await fixture();
    const { skill } = await collect({ name: "demo", repo: "dxbh0517/skill-demo", path: "skills/demo", visibility: "public" }, offline(dir));
    expect(skill.meta.title).toBe("Demo");
    expect(skill.meta.version).toBe("1.2.3");
    expect(skill.commit.sha).toBe("deadbeef");
    expect(skill.description).toBe("Demo skill");
    expect(skill.evals.should_trigger).toEqual(["demo this"]);
    expect(skill.files.map((f) => f.path)).toEqual(["SKILL.md", "scripts/logo.png", "scripts/run.py"]);
    expect(skill.files.find((f) => f.path === "scripts/logo.png")?.content).toBeNull();
    expect(skill.files.find((f) => f.path === "scripts/run.py")?.content).toContain("print");
  });

  it("fails loudly when SKILL.md is missing", async () => {
    const dir = await fixture();
    await expect(
      collect({ name: "demo", repo: "dxbh0517/skill-demo", path: "skills/missing", visibility: "public" }, offline(dir)),
    ).rejects.toThrow(/SKILL.md not found/);
  });

  it("reads the committed fixtures for every public skill", async () => {
    const manifest = (await import("@/skills.json")).default as { skills: { name: string; repo: string; path: string; visibility: "public" | "private" }[] };
    const src = offline(path.resolve("content/fixtures"));
    for (const e of manifest.skills.filter((s) => s.visibility === "public")) {
      const { skill } = await collect(e, src);
      expect(skill.files[0].path).toBe("SKILL.md");
      expect(skill.meta.triggers.length).toBeGreaterThan(0);
    }
  });
});

describe("path traversal", () => {
  const entry = { name: "demo", repo: "dxbh0517/skill-demo", path: "skills/demo", visibility: "public" as const };

  it("safeJoin rejects paths that leave the base dir", () => {
    expect(safeJoin("/out", "a/b.md")).toBe(path.resolve("/out/a/b.md"));
    expect(() => safeJoin("/out", "../evil")).toThrow(/outside/);
    expect(() => safeJoin("/out", "a/../../evil")).toThrow(/outside/);
    expect(() => safeJoin("/out", "/etc/passwd")).toThrow(/outside/);
    expect(() => safeJoin("/out", "")).toThrow(/outside/);
  });

  it("collect refuses a ../ blob path from the offline fixture", async () => {
    const dir = await fixture();
    const base = offline(dir);
    const src: Source = {
      ...base,
      list: async (e, sha) => [...(await base.list(e, sha)), { path: "skills/demo/../../../escape.txt", size: 4 }],
    };
    await expect(collect(entry, src)).rejects.toThrow(/refusing blob path/);
  });

  it("offline read refuses a ../ path", async () => {
    const dir = await fixture();
    await expect(offline(dir).read(entry, "deadbeef", "../../escape.txt")).rejects.toThrow(/outside/);
  });

  it("snapshot refuses to write outside the output dir and writes nothing", async () => {
    const dir = await fixture();
    const out = await mkdtemp(path.join(os.tmpdir(), "dxbh-out-"));
    const { skill } = await collect(entry, offline(dir));
    const raw = new Map([
      ["skill.json", "{}"],
      ["../../escape.txt", "pwned"],
    ]);
    await expect(snapshot(out, entry, skill, raw)).rejects.toThrow(/outside/);
    expect(await readdir(out)).toEqual([]);
    expect(await readdir(path.dirname(out))).not.toContain("escape.txt");
  });

  it("snapshot writes normal files inside the output dir", async () => {
    const dir = await fixture();
    const out = await mkdtemp(path.join(os.tmpdir(), "dxbh-out-"));
    const { skill, raw } = await collect(entry, offline(dir));
    await snapshot(out, entry, skill, raw);
    expect((await readdir(path.join(out, "skill-demo"))).sort()).toContain("skill.json");
  });
});
