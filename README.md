# dxbh-skills

The catalog and installer for dxbh agent skills: skills for Claude Code,
Codex, Cursor, T3 Code and other agents that read `SKILL.md`, focused on
multi-model orchestration, getting work all the way to merged, and setting
up projects so local, preview, staging and production stay apart.

Each skill lives in its own repo, `dxbh0517/skill-<name>`, and works on its
own. This repo lists them in [`skills.json`](skills.json), installs them,
holds the [kit](kit/CONVENTIONS.md) every skill repo follows, and builds the
website at **[skills.dxbh.dev](https://skills.dxbh.dev)**.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Skills: 22](https://img.shields.io/badge/skills-22-brightgreen.svg)

[![signalbox](https://skills.sh/b/dxbh0517/skill-signalbox)](https://skills.sh/dxbh0517/skill-signalbox)
[![ship](https://skills.sh/b/dxbh0517/skill-ship)](https://skills.sh/dxbh0517/skill-ship)
[![pr-triage](https://skills.sh/b/dxbh0517/skill-pr-triage)](https://skills.sh/dxbh0517/skill-pr-triage)
[![council](https://skills.sh/b/dxbh0517/skill-council)](https://skills.sh/dxbh0517/skill-council)
[![feature-audit](https://skills.sh/b/dxbh0517/skill-feature-audit)](https://skills.sh/dxbh0517/skill-feature-audit)
[![design-pass](https://skills.sh/b/dxbh0517/skill-design-pass)](https://skills.sh/dxbh0517/skill-design-pass)
[![responsive-qa](https://skills.sh/b/dxbh0517/skill-responsive-qa)](https://skills.sh/dxbh0517/skill-responsive-qa)

- [Skills](#skills)
- [Install](#install)
- [The standard every skill repo follows](#the-standard-every-skill-repo-follows)
- [Website](#website)
- [Contributing](#contributing)
- [Security](#security)
- [License](#license)

## Skills

| Skill | What it does |
| --- | --- |
| [signalbox](https://github.com/dxbh0517/skill-signalbox) | Turns the current agent into a cheap orchestrator that splits coding work into plan, implement, review, CI and merge phases and sends each phase to the most cost-effective model, using live Claude Code, Codex and Cursor usage. |
| [ship](https://github.com/dxbh0517/skill-ship) | Takes finished work all the way out: opens the PR, gets checks green, merges, then runs and verifies the repo's post-merge steps (deploy, migration, local update, app build). |
| [pr-triage](https://github.com/dxbh0517/skill-pr-triage) | Decides in one step what a pull-request wake-up needs (nothing, a CI fix, a rebase, a review fix, or the merge) and acts without spending tokens on noise. |
| [council](https://github.com/dxbh0517/skill-council) | Several models from different families review the same work in parallel, score it out of 10, and the findings get fixed in bounded rounds. |
| [feature-audit](https://github.com/dxbh0517/skill-feature-audit) | Goes through every feature of an app and checks each one works end to end, returning a pass/broken/partial table with evidence and fixing small breaks. |
| [design-pass](https://github.com/dxbh0517/skill-design-pass) | One entry point for improving how a page or app looks: picks the right installed design skills, audits with screenshots, builds within the project's own components, and verifies. |
| [responsive-qa](https://github.com/dxbh0517/skill-responsive-qa) | Proves a UI change works on phone, tablet, desktop and Safari/WebKit by measuring overflow, clipped content, oversized modals, sticky bars and tap targets. |
| [new-project](https://github.com/dxbh0517/skill-new-project) | Start a project right on day one: folder, repo, hosting, data and links, from your profile. |
| [conventions-profile](https://github.com/dxbh0517/skill-conventions-profile) | One file with your project defaults, detected from your repos; the new-project skills read it. |
| [repo-create](https://github.com/dxbh0517/skill-repo-create) | Local repo in the right folder plus a GitHub or GitLab repo with your settings, created once. |
| [hosting-link](https://github.com/dxbh0517/skill-hosting-link) | Hosting project linked to the repo, production gated on CI, staging and per-env secrets. |
| [data-provision](https://github.com/dxbh0517/skill-data-provision) | Database and cache per environment: production protected, previews isolated, local stays local. |
| [conventions-sync](https://github.com/dxbh0517/skill-conventions-sync) | Apply your shared templates to a repo and find drift later; works on new and existing repos. |
| [project-bootstrap](https://github.com/dxbh0517/skill-project-bootstrap) | Pinned versions, one package manager, a task contract, local services, a database per worktree. |
| [environment-model](https://github.com/dxbh0517/skill-environment-model) | Local, preview, staging, production: each with its own data, and nothing reaching prod by accident. |
| [secrets-hygiene](https://github.com/dxbh0517/skill-secrets-hygiene) | One home per secret, env validation, production guards for local tools, scanning and rotation. |
| [quality-gates](https://github.com/dxbh0517/skill-quality-gates) | Real checks in git hooks, one cheap CI job, and a production gate without paid branch protection. |
| [release-flow](https://github.com/dxbh0517/skill-release-flow) | Gated promotion, staging, gradual rollout, rollback, expand/contract migrations, rehearsed drills. |
| [infra-audit](https://github.com/dxbh0517/skill-infra-audit) | Read-only inventory of what runs where, which environments share data, and ranked findings. |
| [project-doctor](https://github.com/dxbh0517/skill-project-doctor) | Pass/fail checklist of a project against your profile, with a fix command per failure. |
| [project-registry](https://github.com/dxbh0517/skill-project-registry) | One clone per repo, a layout by audience, tiers, a registry file, and safe moves and archiving. |
| [workspace-cleanup](https://github.com/dxbh0517/skill-workspace-cleanup) | Dry-run-first cleanup of worktrees, branches, duplicate clones and Docker that never loses work. |

Each repo's README covers triggers, requirements and privacy notes for that
skill.

## Install

### Hub installer

```bash
git clone https://github.com/dxbh0517/dxbh-skills.git
cd dxbh-skills
./install.sh                    # every public skill
./install.sh ship council       # only the ones you name
./install.sh --list             # the catalog and what is installed
./install.sh --update           # git pull every installed skill repo
./install.sh --uninstall ship   # remove ship's symlinks
```

Or without cloning this repo:

```bash
curl -fsSL https://raw.githubusercontent.com/dxbh0517/dxbh-skills/main/install.sh | bash -s -- ship
```

The installer needs `git` and `python3`. It clones each skill repo into
`~/.local/share/dxbh-skills/<repo>` (set `DXBH_SKILLS_HOME` to change that)
and symlinks the skill folder into:

| Agent | Skills folder |
| --- | --- |
| Generic (`.agents` convention) | `~/.agents/skills/<name>` |
| Claude Code | `~/.claude/skills/<name>` |
| Cursor | `~/.cursor/skills/<name>` |
| Codex | `~/.codex/skills/<name>` |

It is safe to run more than once. An existing symlink with the skill's name
is repointed to the new checkout, which is how links from the old
single-repo layout move over. A real folder with that name is left alone
and reported as `skip`. `--uninstall` removes only symlinks that point into
the checkout folder and keeps the checkouts.

| Variable | Default | Purpose |
| --- | --- | --- |
| `DXBH_SKILLS_HOME` | `~/.local/share/dxbh-skills` | Where skill repos are cloned |
| `DXBH_SKILLS_MANIFEST` | `skills.json` next to `install.sh`, else the copy on GitHub | Catalog path or URL (`http://` works for local testing but prints a warning) |
| `DXBH_SKILLS_GIT_BASE` | `https://github.com` | Clone base; repos come from `<base>/<owner>/<name>` |

### One skill with `npx skills`

```bash
npx skills add dxbh0517/skill-<name>
```

### Use

Start a new agent session and ask for what the skill does ("ship it",
"run the council on this plan"), or call it by name if your agent supports
slash commands (`/signalbox`).

## The standard every skill repo follows

- [kit/CONVENTIONS.md](kit/CONVENTIONS.md): repo layout, `skill.json`
  metadata, trigger evals, the standalone rule, harness-neutral steps, and
  CI.
- [kit/check_skill.py](kit/check_skill.py): the validator each skill repo
  vendors verbatim as `tools/check_skill.py`.

`skills.json` only says where each skill lives:

```json
{"name": "ship", "repo": "dxbh0517/skill-ship", "path": "skills/ship", "visibility": "public"}
```

Display metadata (title, tagline, category, triggers) lives in each repo's
`skill.json`; the site reads it at build time. The format is defined in
[schema/skills.schema.json](schema/skills.schema.json) and checked by
`python3 tools/check_manifest.py`.

## Website

skills.dxbh.dev is the catalog: every public skill with its rendered SKILL.md,
an install picker, a file browser, the workflow graph, a ⌘K search palette and a
trigger tester. It is built from each skill repo's files at build time; nothing
about a skill is copied into this repo by hand. Design decisions are in
[docs/DESIGN.md](docs/DESIGN.md).

- **Mark:** [`public/logo.svg`](public/logo.svg), the dxbh.dev cobalt tile and
  geometric "D" with a small blocky "S" (skills) in the bottom-right notch, like
  ui.dxbh.dev's "UI" tag, and an amber patch cord running inside the D's stroke between two jacks
  (also the `app/icon.svg` favicon and the apple touch icon).
- **Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, shiki and
  marked for content, vitest and Testing Library for units, Playwright for e2e.
  pnpm 12 and Node 26 (`.nvmrc`); dxbh-ui uses the same Node version.
  See [dxbh-ui](https://github.com/dxbh0517/dxbh-ui).
- **Static:** every page, OG image, `llms.txt`, `llms-full.txt`, `sitemap.xml` and
  `robots.txt` is generated at build time; there are no runtime GitHub calls.

```bash
pnpm install
pnpm gen            # fetch every public skill from GitHub into content/generated/
pnpm gen:offline    # or read content/fixtures/ instead (no network)
pnpm dev            # http://localhost:3000
pnpm typecheck && pnpm lint && pnpm test
pnpm build && pnpm test:e2e
```

`pnpm gen` reads [`skills.json`](skills.json) and, for each public entry, fetches
`skill.json`, `evals/triggers.json`, `README.md`, `CHANGELOG.md`, the whole
`skills/<name>/` folder and the latest commit. Private entries never reach the
site. `pnpm gen --snapshot` also refreshes `content/fixtures/`. `pnpm build` runs
the fetch first unless `content/generated/catalog.json` is under an hour old.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://skills.dxbh.dev` | Canonical origin for metadata, sitemap, OG images and JSON-LD |
| `GITHUB_TOKEN` | unset | Optional; raises the GitHub API rate limit for `pnpm gen`. Never printed |
| `DXBH_GEN_STRICT` | unset | `1` makes `pnpm gen` fail instead of falling back to the committed fixtures when GitHub can't be reached (CI sets it) |
| `VERCEL_FORCE_NO_BUILD_CACHE` | `1` on Vercel (production) | Keep it set. On 2026-11-29 a restored Turbopack build cache shipped the previous deploy's CSS chunk for a commit that changed `app/globals.css`; the deploy was green but served stale styles. A full build takes about 20 s |

**How rebuilds work.** The site redeploys when a skill changes:
[`.github/workflows/rebuild.yml`](.github/workflows/rebuild.yml) runs on a
`skill-updated` `repository_dispatch`, daily, or by hand, and calls the Vercel deploy
hook in the `VERCEL_DEPLOY_HOOK` secret (it skips with a notice when the secret is
unset). Skill repos send that dispatch on push to main by copying
[`kit/notify-hub.yml`](kit/notify-hub.yml), which needs a `HUB_DISPATCH_TOKEN`
secret ([kit/CONVENTIONS.md](kit/CONVENTIONS.md#telling-the-hub-to-rebuild)).

## Contributing

A new skill is a new repo:

1. Create `dxbh0517/skill-<name>` following [kit/CONVENTIONS.md](kit/CONVENTIONS.md),
   and make `python3 tools/check_skill.py` and its tests pass.
2. Open a PR here adding it to [`skills.json`](skills.json) and to the table
   above.

Fixes to an existing skill go to that skill's repo. Changes to the
installer, catalog or kit go here. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

See [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © dxbh0517

Not affiliated with Anthropic, Cursor, or T3 Code. Product names belong to
their owners.
