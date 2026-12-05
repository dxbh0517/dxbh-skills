import Link from "next/link";
import { CatalogGrid } from "@/components/catalog-grid";
import { CommandLine } from "@/components/copy-button";
import { PatchPanel } from "@/components/patch-panel";
import { TriggerTester } from "@/components/trigger-tester";
import { getSkills } from "@/lib/catalog";
import { hubCommand } from "@/lib/install";
import { examplePrompts, panelFor } from "@/lib/panel";
import { toScoreInput } from "@/lib/search";
import { HUB_GITHUB } from "@/lib/site";
import { countWord } from "@/lib/words";

export default function Home() {
  const skills = getSkills();
  const { layout, compact, hub, edgeText } = panelFor(skills);
  const n = countWord(skills.length);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container">
          <div>
            <h1 id="hero-title">Agent skills, patched together.</h1>
            <p className="lede">
              {n} SKILL.md skills for Claude Code, Codex, Cursor and T3 Code. Each sets up, plans, ships, reviews or checks work,
              then hands off.
            </p>
            <div className="install">
              <CommandLine command={hubCommand()} label="Install every skill" />
              <p className="install-note">Installs all {skills.length}. Add skill names after <code>--</code> to pick.</p>
            </div>
            <div className="actions">
              <Link href="/try" className="btn">
                Test a request
              </Link>
              <Link href="#skills" className="btn btn-quiet">
                Browse the {skills.length} skills
              </Link>
            </div>
          </div>
          <PatchPanel layout={layout} compact={compact} edgeText={edgeText} highlight={hub} />
        </div>
      </section>

      <section id="skills" className="section" aria-labelledby="skills-title">
        <div className="container">
          <div className="section-head">
            <h2 id="skills-title">{n} skills, sorted by job</h2>
            <p>Every skill lives in its own repo and works alone. The cords above are optional hand-offs, never requirements.</p>
          </div>
          <CatalogGrid skills={skills} />
        </div>
      </section>

      <section className="band" aria-labelledby="try-title">
        <div className="container">
          <div>
            <h2 id="try-title">Ask it the way you would</h2>
            <p className="lede">Type a request and see which skill’s triggers it hits, and which near misses push a skill away.</p>
            <div className="actions">
              <Link href="/try" className="btn">
                Open the full tester
              </Link>
            </div>
          </div>
          <TriggerTester skills={skills.map(toScoreInput)} examples={examplePrompts(skills, 3)} limit={3} />
        </div>
      </section>

      <section className="section" aria-labelledby="standard-title">
        <div className="container">
          <div className="section-head">
            <h2 id="standard-title">One standard for every repo</h2>
            <p>
              The <Link className="text-link" href="/docs/conventions">conventions</Link> every skill repo follows, checked by the
              same vendored script.
            </p>
          </div>
          <dl className="standard">
            <div>
              <dt>Works alone</dt>
              <dd>No skill needs another one installed. Hand-offs say “if installed”.</dd>
            </div>
            <div>
              <dt>Every harness</dt>
              <dd>Each T3 Code step has a Claude Code, Codex and Cursor fallback.</dd>
            </div>
            <div>
              <dt>Trigger evals</dt>
              <dd>
                <code>evals/triggers.json</code> lists prompts that should and should not load it.{" "}
                <a className="text-link" href={`${HUB_GITHUB}/blob/main/kit/check_skill.py`}>
                  check_skill.py
                </a>{" "}
                validates it.
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
