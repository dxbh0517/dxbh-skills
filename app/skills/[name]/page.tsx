import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileTree } from "@/components/file-tree";
import { InstallPicker } from "@/components/install-picker";
import { PatchPanel } from "@/components/patch-panel";
import { TriggerTester } from "@/components/trigger-tester";
import { getSkill, getSkills } from "@/lib/catalog";
import { installOptions } from "@/lib/install";
import { CATEGORY_LABEL, formatDate, harnessLabel } from "@/lib/labels";
import { renderMarkdown, trimChangelog } from "@/lib/markdown";
import { panelFor } from "@/lib/panel";
import { toScoreInput } from "@/lib/search";
import { absolute } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getSkills().map((s) => ({ name: s.name }));
}

export async function generateMetadata({ params }: PageProps<"/skills/[name]">): Promise<Metadata> {
  const { name } = await params;
  const skill = getSkill(name);
  if (!skill) return {};
  return {
    title: `${skill.meta.title}: ${skill.meta.tagline.replace(/\.$/, "")}`,
    description: skill.meta.tagline,
    alternates: { canonical: `/skills/${name}` },
    openGraph: { title: skill.meta.title, description: skill.meta.tagline, url: `/skills/${name}` },
  };
}

export default async function SkillPage({ params }: PageProps<"/skills/[name]">) {
  const { name } = await params;
  const skill = getSkill(name);
  if (!skill) notFound();
  const skills = getSkills();
  const paths = skill.files.map((f) => f.path);

  const [bodyHtml, changelogHtml] = await Promise.all([
    renderMarkdown(skill.body, { skill: name, files: paths, headingOffset: 2 }),
    skill.changelog ? renderMarkdown(trimChangelog(skill.changelog), { headingOffset: 1 }) : Promise.resolve(""),
  ]);

  const related = [
    ...new Set([...skill.meta.works_with, ...skills.filter((s) => s.meta.works_with.includes(name)).map((s) => s.name)]),
  ]
    .map((n) => skills.find((s) => s.name === n))
    .filter((s) => !!s);
  const { layout, compact, edgeText } = panelFor(skills);
  const repoUrl = `https://github.com/${skill.repo}`;
  const fm = Object.entries(skill.frontmatter);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: skill.meta.title,
    description: skill.description,
    url: absolute(`/skills/${name}`),
    codeRepository: repoUrl,
    version: skill.meta.version,
    dateModified: skill.commit.date,
    license: "https://opensource.org/licenses/MIT",
    programmingLanguage: "Markdown",
    keywords: [skill.meta.category, ...skill.meta.triggers].join(", "),
    author: { "@type": "Person", name: "dxbh0517", url: "https://github.com/dxbh0517" },
  };

  return (
    <div className="container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="page-head">
        <nav aria-label="Breadcrumb">
          <ol className="crumbs">
            <li>
              <Link href="/skills">Skills</Link>
            </li>
            <li aria-current="page">{skill.name}</li>
          </ol>
        </nav>
        <h1>{skill.meta.title}</h1>
        <p className="lede">{skill.meta.tagline}</p>
        <dl className="facts">
          <div>
            <dt>Version</dt>
            <dd className="mono">{skill.meta.version}</dd>
          </div>
          <div>
            <dt>Last updated</dt>
            <dd>
              <time dateTime={skill.commit.date}>{formatDate(skill.commit.date)}</time>
            </dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>{CATEGORY_LABEL[skill.meta.category]}</dd>
          </div>
          <div>
            <dt>Works in</dt>
            <dd>{skill.meta.harnesses.map(harnessLabel).join(", ")}</dd>
          </div>
          <div>
            <dt>Requires</dt>
            <dd className="mono">{skill.meta.requires.join(", ") || "nothing extra"}</dd>
          </div>
          <div>
            <dt>Repository</dt>
            <dd>
              <a className="text-link" href={repoUrl}>
                {skill.repo}
              </a>
            </dd>
          </div>
        </dl>
      </header>

      <div className="skill-layout">
        <section className="block" aria-labelledby="install">
          <h2 id="install">Install</h2>
          <InstallPicker options={installOptions(skill)} />
        </section>

        <section className="block" aria-labelledby="triggers">
          <h2 id="triggers">Say this</h2>
          <ul className="trigger-list">
            {skill.meta.triggers.map((t) => (
              <li key={t} className="phrase">
                {t}
              </li>
            ))}
          </ul>
          <p className="hint">Or call it by name where your agent has slash commands: <code>/{skill.name}</code>.</p>
        </section>

        <aside className="rail" aria-label="Related">
          {related.length > 0 && (
            <section aria-labelledby="works-with">
              <h2 id="works-with">Works with</h2>
              <ul className="rail-list">
                {related.map((r) => (
                  <li key={r.name}>
                    <Link href={`/skills/${r.name}`}>
                      <strong>{r.meta.title}</strong>
                      <span>{r.meta.tagline}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section aria-labelledby="test-it">
            <h2 id="test-it">Would it load?</h2>
            <TriggerTester
              skills={skills.map(toScoreInput)}
              focus={skill.name}
              limit={3}
              label="Type a request"
              examples={skill.evals.should_not_trigger.slice(0, 1).concat(skill.evals.should_trigger.slice(0, 1))}
            />
          </section>
          <section aria-labelledby="plugs-in">
            <h2 id="plugs-in">Where it plugs in</h2>
            <PatchPanel layout={layout} compact={compact} edgeText={edgeText} highlight={skill.name} />
          </section>
        </aside>

        <section className="block" aria-labelledby="skill-md">
          <h2 id="skill-md">SKILL.md</h2>
          <div className="doc">
            {fm.length > 0 && (
              <table className="frontmatter" aria-label="Frontmatter">
                <tbody>
                  {fm.map(([k, v]) => (
                    <tr key={k}>
                      <th scope="row">
                        <code>{k}</code>
                      </th>
                      <td>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="prose" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
          </div>
        </section>

        <section className="block" aria-labelledby="files">
          <h2 id="files">Files</h2>
          <FileTree skill={skill.name} paths={paths} title="Files" collapsible={false} />
        </section>

        {changelogHtml && (
          <section className="block" aria-labelledby="changelog">
            <h2 id="changelog">Changelog</h2>
            <div className="prose" dangerouslySetInnerHTML={{ __html: changelogHtml }} />
          </section>
        )}
      </div>
    </div>
  );
}
