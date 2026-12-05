# skill-project-registry

One clone per repo, a layout by audience, tiers, a registry file, and safe moves and archiving.

Part of [dxbh-skills](https://github.com/dxbh0517/dxbh-skills). Browse all skills at
[skills.dxbh.dev](https://skills.dxbh.dev).

## What it does

Organise many projects on one machine and one git account - a predictable folder layout grouped by audience, exactly one canonical clone per repo with script-safe folder names, a registry file listing each project's tier, environments, hosting and data resources, tiers that decide how much process each project gets, and a safe procedure to rename, move, archive or retire repos.

Goal: for any project, a person or agent can answer "where is the one clone, what tier is it, where does it run, what data does it use, who is it for" from one file, and the folder layout makes the answer obvious.

## Install

```sh
# 1. skills CLI
npx skills add dxbh0517/skill-project-registry

# 2. hub installer
git clone https://github.com/dxbh0517/dxbh-skills && ./dxbh-skills/install.sh project-registry

# 3./4. manual: clone and symlink into your harness's skills folder
git clone https://github.com/dxbh0517/skill-project-registry
ln -s "$PWD/skill-project-registry/skills/project-registry" ~/.claude/skills/project-registry   # Claude Code
# or ~/.agents/skills/project-registry, ~/.cursor/skills/project-registry, ~/.codex/skills/project-registry
```

## Triggers

Use when the user says "organise my projects folder", "I have too many repos", "make a project registry", "which projects need staging", "archive old repos", "rename my clone folders", "where should my code live", or "I keep editing the wrong clone".

Not for cleaning disk space from worktrees and Docker (workspace-cleanup) or auditing cloud resources (infra-audit), though it reuses their output.

Works alongside [workspace-cleanup](https://skills.dxbh.dev/skills/workspace-cleanup), [infra-audit](https://skills.dxbh.dev/skills/infra-audit), [project-bootstrap](https://skills.dxbh.dev/skills/project-bootstrap) if installed; it does not need them.

## Requirements

- `git`
- `sh`
- Harnesses: Claude Code, Codex, Cursor, T3 Code.

## Privacy

The registry file holds names, paths, repos and providers, never secrets. Moves and archives are proposed first and run only after you confirm.

## Development

```sh
python3 tools/check_skill.py
bash tests/run.sh
```

## License

MIT
