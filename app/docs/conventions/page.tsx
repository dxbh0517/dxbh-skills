import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { renderMarkdown } from "@/lib/markdown";
import { HUB_GITHUB } from "@/lib/site";

export const metadata: Metadata = {
  title: "Conventions",
  description: "The layout, metadata, trigger evals and CI every dxbh skill repo follows.",
  alternates: { canonical: "/docs/conventions" },
};

export default async function ConventionsPage() {
  const src = await readFile(path.join(process.cwd(), "kit/CONVENTIONS.md"), "utf8");
  const body = src.replace(/^# .*\n+/, "");
  const html = await renderMarkdown(body, { headingOffset: 0, linkBase: `${HUB_GITHUB}/blob/main/kit` });
  return (
    <div className="container">
      <header className="page-head">
        <h1>Skill repo conventions</h1>
        <p className="lede">
          What every <code>dxbh0517/skill-*</code> repo holds and how it is checked. Each repo vendors{" "}
          <a className="text-link" href={`${HUB_GITHUB}/blob/main/kit/check_skill.py`}>
            kit/check_skill.py
          </a>{" "}
          verbatim and runs it in CI.
        </p>
      </header>
      <article className="prose prose-page" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
