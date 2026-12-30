import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/copy-button";
import { FileTree } from "@/components/file-tree";
import { getSkill, getSkills } from "@/lib/catalog";
import { highlightCode, langForPath, renderMarkdown } from "@/lib/markdown";
import { fileHref, filePathFromParams } from "@/lib/search";

export const dynamicParams = false;

// Raw segments: Next encodes them itself (see filePathFromParams).
export function generateStaticParams() {
  return getSkills().flatMap((s) => s.files.map((f) => ({ name: s.name, path: f.path.split("/") })));
}

export async function generateMetadata({ params }: PageProps<"/skills/[name]/files/[...path]">): Promise<Metadata> {
  const { name, path } = await params;
  const file = filePathFromParams(path);
  const skill = getSkill(name);
  if (!skill) return {};
  return {
    title: `${file} in ${skill.meta.title}`,
    description: `${file} from the ${skill.meta.title} skill (${skill.repo}).`,
    alternates: { canonical: fileHref(name, file) },
    // Raw file views copy content that already lives on GitHub and the skill page,
    // so keep them out of the index and let Google crawl through to the skill pages.
    robots: { index: false, follow: true },
  };
}

function formatSize(bytes: number): string {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
}

export default async function FilePage({ params }: PageProps<"/skills/[name]/files/[...path]">) {
  const { name, path } = await params;
  const skill = getSkill(name);
  const filePath = filePathFromParams(path);
  const file = skill?.files.find((f) => f.path === filePath);
  if (!skill || !file) notFound();

  const paths = skill.files.map((f) => f.path);
  const isMarkdown = /\.mdx?$/i.test(file.path);
  const baseDir = file.path.includes("/") ? file.path.slice(0, file.path.lastIndexOf("/")) : "";
  const html =
    file.content === null
      ? null
      : isMarkdown
        ? await renderMarkdown(file.content, { skill: name, files: paths, baseDir, headingOffset: 1 })
        : await highlightCode(file.content, langForPath(file.path));
  const githubUrl = `https://github.com/${skill.repo}/blob/${skill.commit.sha}/${skill.path}/${file.path}`;
  const lines = file.content ? file.content.replace(/\n$/, "").split("\n").length : 0;

  return (
    <div className="container">
      <header className="page-head">
        <nav aria-label="Breadcrumb">
          <ol className="crumbs">
            <li>
              <Link href="/skills">Skills</Link>
            </li>
            <li>
              <Link href={`/skills/${name}`}>{name}</Link>
            </li>
            <li aria-current="page">{file.path}</li>
          </ol>
        </nav>
        <h1>{file.path.split("/").pop()}</h1>
      </header>
      <div className="files-layout">
        <FileTree skill={name} paths={paths} current={file.path} />
        <article aria-label={file.path}>
          <div className="file-bar">
            <span className="path">
              {skill.path}/{file.path}
            </span>
            <span className="meta">
              <span className="num">
                {lines ? `${lines} lines, ` : ""}
                {formatSize(file.size)}
              </span>
              <a className="text-link" href={githubUrl}>
                View on GitHub
              </a>
              {file.content !== null && <CopyButton text={file.content} label={`Copy ${file.path}`} />}
            </span>
          </div>
          {html === null ? (
            <p className="empty">This file is binary or too large to show here. Open it on GitHub.</p>
          ) : isMarkdown ? (
            <div className="doc">
              <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
            </div>
          ) : (
            <div className="code-view numbered" dangerouslySetInnerHTML={{ __html: html }} />
          )}
        </article>
      </div>
    </div>
  );
}
