# skill-hosting-link

Hosting project linked to the repo, production gated on CI, staging and per-env secrets.

Part of [dxbh-skills](https://github.com/dxbh0517/dxbh-skills). Browse all skills at
[skills.dxbh.dev](https://skills.dxbh.dev).

## What it does

Create or link a new project's hosting and wire it to the repo the way the profile says - project in the right team, local link, git connection, root directory for monorepos, framework and runtime version, production branch, deployment protection and an automation bypass for E2E, production gated on the CI check (deployment checks), a staging custom environment for tiers that have staging, per-environment secrets, analytics, rollout settings, domains and spend limits. Vercel in depth, with Netlify, Cloudflare, Fly and Render references and a generic fallback; every step has the exact CLI or API command, a dashboard path, a verification and an undo.

Goal: the hosting project is created once, in the right team, connected to the right repo and branch, cannot serve production until CI passes, and has an environment for each environment the tier needs, each with its own secrets.

## Install

```sh
# 1. skills CLI
npx skills add dxbh0517/skill-hosting-link

# 2. hub installer
git clone https://github.com/dxbh0517/dxbh-skills && ./dxbh-skills/install.sh hosting-link

# 3./4. manual: clone and symlink into your harness's skills folder
git clone https://github.com/dxbh0517/skill-hosting-link
ln -s "$PWD/skill-hosting-link/skills/hosting-link" ~/.claude/skills/hosting-link   # Claude Code
# or ~/.agents/skills/hosting-link, ~/.cursor/skills/hosting-link, ~/.codex/skills/hosting-link
```

## Triggers

Use when the user says "create the Vercel project", "link this repo to Vercel", "set up hosting for the new app", "gate production on CI", "add a staging environment", "add the domain", or as phase 3 and 5 of new-project.

Not for databases and caches (data-provision), release strategy for an existing app (release-flow), or one deploy (ship).

Works alongside [new-project](https://skills.dxbh.dev/skills/new-project), [data-provision](https://skills.dxbh.dev/skills/data-provision), [release-flow](https://skills.dxbh.dev/skills/release-flow), [quality-gates](https://skills.dxbh.dev/skills/quality-gates) if installed; it does not need them.

## Requirements

- `git`
- `vercel, netlify, wrangler, flyctl or render CLI`
- Harnesses: Claude Code, Codex, Cursor, T3 Code.

## Privacy

Generated secrets (bypass tokens, auth secrets) go from a 0600 temp file into the CLI and are deleted; they are never printed or written into the repo.

## Development

```sh
python3 tools/check_skill.py
bash tests/run.sh
```

## License

MIT
