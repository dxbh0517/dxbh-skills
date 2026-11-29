/**
 * Builds content/generated/catalog.json from skills.json.
 *
 *   pnpm gen                       fetch every public skill from GitHub
 *   pnpm gen --offline [dir]       read the same files from a fixture dir (default content/fixtures)
 *   pnpm gen --snapshot            fetch from GitHub and also refresh content/fixtures
 *   tsx scripts/fetch-skills.ts --if-stale
 *                                  (prebuild) skip when catalog.json is under an hour old
 *
 * GITHUB_TOKEN is used when set (higher rate limit) and is never printed.
 */
import { mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  MAX_FILE_BYTES,
  buildSkill,
  isTextPath,
  pruneLinks,
  publicEntries,
} from "../lib/normalize";
import type { Catalog, ManifestEntry, Skill, SkillFile } from "../lib/types";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "content/generated");
const FIXTURE_DIR = path.join(ROOT, "content/fixtures");
const COMMIT_FILE = ".commit.json";

export interface Source {
  commit(entry: ManifestEntry): Promise<{ sha: string; date: string }>;
  list(entry: ManifestEntry, sha: string): Promise<{ path: string; size: number }[]>;
  read(entry: ManifestEntry, sha: string, file: string): Promise<string | null>;
}

function headers(): Record<string, string> {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "dxbh-skills-site-build",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

async function getJson<T>(url: string): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: headers() });
    if (res.ok) return (await res.json()) as T;
    if (attempt >= 3 || (res.status !== 502 && res.status !== 503 && res.status !== 504)) {
      const hint = res.status === 403 || res.status === 429 ? " (rate limited? set GITHUB_TOKEN)" : "";
      throw new Error(`GET ${url} -> ${res.status}${hint}`);
    }
    await new Promise((r) => setTimeout(r, 500 * attempt));
  }
}

const github: Source = {
  async commit(entry) {
    const [c] = await getJson<{ sha: string; commit: { committer: { date: string } } }[]>(
      `https://api.github.com/repos/${entry.repo}/commits?per_page=1`,
    );
    return { sha: c.sha, date: c.commit.committer.date };
  },
  async list(entry, sha) {
    const tree = await getJson<{ tree: { path: string; type: string; size?: number }[]; truncated: boolean }>(
      `https://api.github.com/repos/${entry.repo}/git/trees/${sha}?recursive=1`,
    );
    if (tree.truncated) console.warn(`warn: tree for ${entry.repo} is truncated`);
    return tree.tree.filter((t) => t.type === "blob").map((t) => ({ path: t.path, size: t.size ?? 0 }));
  },
  async read(entry, sha, file) {
    const res = await fetch(`https://raw.githubusercontent.com/${entry.repo}/${sha}/${file}`, {
      headers: process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {},
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`raw ${entry.repo}/${file} -> ${res.status}`);
    return res.text();
  },
};

/** Resolves `rel` under `base` and throws if the result escapes it (e.g. `../` in a repo blob path). */
export function safeJoin(base: string, rel: string): string {
  const root = path.resolve(base);
  const target = path.resolve(root, rel);
  if (target === root || !target.startsWith(root + path.sep)) {
    throw new Error(`refusing path outside ${root}: ${JSON.stringify(rel)}`);
  }
  return target;
}

function repoDir(base: string, entry: ManifestEntry): string {
  return safeJoin(base, entry.repo.split("/")[1]);
}

async function walk(dir: string, prefix = ""): Promise<{ path: string; size: number }[]> {
  const out: { path: string; size: number }[] = [];
  for (const d of await readdir(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${d.name}` : d.name;
    if (d.isDirectory()) out.push(...(await walk(path.join(dir, d.name), rel)));
    else if (d.name !== COMMIT_FILE) out.push({ path: rel, size: (await stat(path.join(dir, d.name))).size });
  }
  return out;
}

export function offline(base: string): Source {
  return {
    async commit(entry) {
      return JSON.parse(await readFile(path.join(repoDir(base, entry), COMMIT_FILE), "utf8"));
    },
    async list(entry) {
      return walk(repoDir(base, entry));
    },
    async read(entry, _sha, file) {
      const target = safeJoin(repoDir(base, entry), file);
      try {
        return await readFile(target, "utf8");
      } catch {
        return null;
      }
    },
  };
}

function parseJson(text: string | null, label: string): unknown {
  if (text === null) return {};
  try {
    return JSON.parse(text);
  } catch {
    console.warn(`warn: ${label} is not valid JSON`);
    return {};
  }
}

export async function collect(entry: ManifestEntry, src: Source): Promise<{ skill: Skill; raw: Map<string, string> }> {
  const commit = await src.commit(entry);
  const blobs = await src.list(entry, commit.sha);
  const raw = new Map<string, string>();
  const read = async (file: string) => {
    const text = await src.read(entry, commit.sha, file);
    if (text !== null) raw.set(file, text);
    return text;
  };

  const prefix = `${entry.path.replace(/\/$/, "")}/`;
  for (const b of blobs) {
    if (path.posix.isAbsolute(b.path) || b.path.split(/[\\/]/).some((p) => p === ".." || p === ".")) {
      throw new Error(`${entry.repo}: refusing blob path ${JSON.stringify(b.path)}`);
    }
  }
  const files: SkillFile[] = [];
  for (const b of blobs.filter((b) => b.path.startsWith(prefix))) {
    const rel = b.path.slice(prefix.length);
    const showable = isTextPath(rel) && b.size <= MAX_FILE_BYTES;
    const content = showable ? await read(b.path) : null;
    files.push({ path: rel, size: b.size, content });
  }

  const [skillJson, triggersJson, readme, changelog] = await Promise.all([
    read("skill.json"),
    read("evals/triggers.json"),
    read("README.md"),
    read("CHANGELOG.md"),
  ]);
  const skillMd = files.find((f) => f.path === "SKILL.md")?.content;
  if (!skillMd) throw new Error(`${entry.repo}: ${prefix}SKILL.md not found`);

  const skill = buildSkill({
    entry,
    skillJson: parseJson(skillJson, `${entry.repo}/skill.json`),
    triggersJson: parseJson(triggersJson, `${entry.repo}/evals/triggers.json`),
    skillMd,
    readme: readme ?? "",
    changelog: changelog ?? "",
    files,
    commit,
  });
  return { skill, raw };
}

export async function snapshot(base: string, entry: ManifestEntry, skill: Skill, raw: Map<string, string>) {
  const dir = repoDir(base, entry);
  // Check every target before touching the disk, so a bad path leaves the old snapshot intact.
  const targets = [...raw].map(([file, text]) => [safeJoin(dir, file), text] as const);
  await rm(dir, { recursive: true, force: true });
  for (const [target, text] of targets) {
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, text);
  }
  await writeFile(safeJoin(dir, COMMIT_FILE), `${JSON.stringify(skill.commit, null, 2)}\n`);
}

async function main() {
  const args = process.argv.slice(2);
  const offlineIdx = args.indexOf("--offline");
  const isOffline = offlineIdx !== -1;
  const fixtureArg = isOffline ? args[offlineIdx + 1] : undefined;
  const fixtureDir = fixtureArg && !fixtureArg.startsWith("--") ? path.resolve(fixtureArg) : FIXTURE_DIR;
  const doSnapshot = args.includes("--snapshot");

  if (args.includes("--if-stale")) {
    try {
      const prev = JSON.parse(await readFile(path.join(OUT_DIR, "catalog.json"), "utf8")) as Catalog;
      const age = Date.now() - Date.parse(prev.generatedAt);
      if (age >= 0 && age < 60 * 60 * 1000) {
        console.log(`gen: catalog.json is ${Math.round(age / 60000)} min old (${prev.source}), skipping fetch`);
        return;
      }
    } catch {
      // no catalog yet: fetch it
    }
  }

  const manifest = JSON.parse(await readFile(path.join(ROOT, "skills.json"), "utf8"));
  const entries = publicEntries(manifest);
  let src = isOffline ? offline(fixtureDir) : github;
  let fellBack = false;

  let results;
  try {
    results = await Promise.all(entries.map((e) => collect(e, src)));
  } catch (err) {
    // Shared build IPs get rate-limited by the GitHub API. Ship the committed snapshot
    // rather than failing the deploy, but say so loudly. Set GITHUB_TOKEN to avoid this.
    if (isOffline || doSnapshot || process.env.DXBH_GEN_STRICT === "1") throw err;
    console.warn(`gen: WARNING GitHub fetch failed (${err instanceof Error ? err.message : err}); using committed fixtures`);
    src = offline(fixtureDir);
    fellBack = true;
    results = await Promise.all(entries.map((e) => collect(e, src)));
  }
  if (doSnapshot && !isOffline) {
    for (let i = 0; i < entries.length; i++) await snapshot(FIXTURE_DIR, entries[i], results[i].skill, results[i].raw);
  }

  const catalog: Catalog = {
    generatedAt: new Date().toISOString(),
    source: isOffline || fellBack ? "offline" : "github",
    skills: pruneLinks(results.map((r) => r.skill)),
  };
  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(safeJoin(OUT_DIR, "catalog.json"), `${JSON.stringify(catalog)}\n`);
  console.log(
    `gen: ${catalog.skills.length} skills from ${catalog.source}${doSnapshot ? " (fixtures refreshed)" : ""} -> content/generated/catalog.json`,
  );
}

if (process.argv[1] && import.meta.filename === path.resolve(process.argv[1])) {
  main().catch((err) => {
    console.error(`gen failed: ${err instanceof Error ? err.message : err}`);
    process.exit(1);
  });
}
