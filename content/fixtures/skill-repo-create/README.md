# skill-repo-create

Local repo in the right folder plus a GitHub or GitLab repo with your settings, created once.

Part of [dxbh-skills](https://github.com/dxbh0517/dxbh-skills). Browse all skills at
[skills.dxbh.dev](https://skills.dxbh.dev).

## What it does

Create a new project's repository properly - local folder in the right tier with the profile's naming rule, scaffolded with the framework's official non-interactive CLI, default branch, .gitignore, .editorconfig, licence, README with a Development section, a conventional first commit - then the remote repo on GitHub (gh) or GitLab (glab) with visibility, description, topics, homepage, squash-only merges, automatic head-branch deletion, Renovate or Dependabot, security updates, PR template, optional CODEOWNERS, and branch protection or rulesets only where the plan allows. Idempotent, every remote step confirmed and verified.

Goal: a repository that looks like every other repo of the same tier, both on disk and on the git host, created once and never half-configured.

## Install

```sh
# 1. skills CLI
npx skills add dxbh0517/skill-repo-create

# 2. hub installer
git clone https://github.com/dxbh0517/dxbh-skills && ./dxbh-skills/install.sh repo-create

# 3./4. manual: clone and symlink into your harness's skills folder
git clone https://github.com/dxbh0517/skill-repo-create
ln -s "$PWD/skill-repo-create/skills/repo-create" ~/.claude/skills/repo-create   # Claude Code
# or ~/.agents/skills/repo-create, ~/.cursor/skills/repo-create, ~/.codex/skills/repo-create
```

## Triggers

Use when the user says "create the repo", "init a new repo for this", "push this to a new GitHub repo", "set up the GitHub repo settings like my others", "scaffold a Next.js app in my products folder", or as step L1-L4 and G1-G8 of new-project.

Not for hosting or databases (hosting-link, data-provision) or changing an existing repo's templates (conventions-sync).

Works alongside [new-project](https://skills.dxbh.dev/skills/new-project), [conventions-sync](https://skills.dxbh.dev/skills/conventions-sync), [quality-gates](https://skills.dxbh.dev/skills/quality-gates) if installed; it does not need them.

## Requirements

- `git`
- `gh or glab`
- `node>=20 (for the planner)`
- Harnesses: Claude Code, Codex, Cursor, T3 Code.

## Privacy

Runs only `git` and your git host's CLI. Nothing is made public or pushed without your confirmation.

## Development

```sh
python3 tools/check_skill.py
bash tests/run.sh
```

## License

MIT
