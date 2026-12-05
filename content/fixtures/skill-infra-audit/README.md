# skill-infra-audit

Read-only inventory of what runs where, which environments share data, and ranked findings.

Part of [dxbh-skills](https://github.com/dxbh0517/dxbh-skills). Browse all skills at
[skills.dxbh.dev](https://skills.dxbh.dev).

## What it does

Read-only audit of where a developer's or team's projects are deployed and how their environments connect - inventories git repos, hosting projects, databases, caches, queues, domains and integrations across providers (Vercel, Netlify, Cloudflare, Fly, Render, Neon, Supabase, PlanetScale, Upstash, AWS and unknown ones), builds a matrix of which environments share data or credentials, checks protection, backups, preview isolation, unused resources and cost risks, and writes a ranked findings report with a fix plan. Never changes anything and never reads secret values.

Goal: one report that answers "what runs where, what touches production data, what is unprotected, and what is unused", with evidence for each claim and a prioritised plan. The audit itself changes nothing.

## Install

```sh
# 1. skills CLI
npx skills add dxbh0517/skill-infra-audit

# 2. hub installer
git clone https://github.com/dxbh0517/dxbh-skills && ./dxbh-skills/install.sh infra-audit

# 3./4. manual: clone and symlink into your harness's skills folder
git clone https://github.com/dxbh0517/skill-infra-audit
ln -s "$PWD/skill-infra-audit/skills/infra-audit" ~/.claude/skills/infra-audit   # Claude Code
# or ~/.agents/skills/infra-audit, ~/.cursor/skills/infra-audit, ~/.codex/skills/infra-audit
```

## Triggers

Use when the user says "audit my hosting", "what's deployed where", "which environments share a database", "review my infrastructure", "inventory my Vercel/Neon/Supabase projects", "find previews pointing at production", or "what can I delete to save money".

Not for fixing one project's environments (environment-model), cleaning the local disk (workspace-cleanup), or auditing app features (feature-audit).

Works alongside [environment-model](https://skills.dxbh.dev/skills/environment-model), [secrets-hygiene](https://skills.dxbh.dev/skills/secrets-hygiene), [release-flow](https://skills.dxbh.dev/skills/release-flow), [project-registry](https://skills.dxbh.dev/skills/project-registry) if installed; it does not need them.

## Requirements

- `git`
- `sh`
- `provider CLIs or MCP servers (read-only)`
- Harnesses: Claude Code, Codex, Cursor, T3 Code.

## Privacy

Read-only. Provider CLIs are called with list/inspect commands only and their output is filtered so credentials never reach the transcript. The report names variables, never values.

## Development

```sh
python3 tools/check_skill.py
bash tests/run.sh
```

## License

MIT
