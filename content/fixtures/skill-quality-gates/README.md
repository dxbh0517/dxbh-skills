# skill-quality-gates

Real checks in git hooks, one cheap CI job, and a production gate without paid branch protection.

Part of [dxbh-skills](https://github.com/dxbh0517/dxbh-skills). Browse all skills at
[skills.dxbh.dev](https://skills.dxbh.dev).

## What it does

Set up local-first quality gates - git hooks that run the real checks (format, lint, secret scan on commit; typecheck, tests and schema-drift on push) plus one small CI job that stays inside free CI minutes and still blocks broken code from reaching production, even on plans without branch protection. Detects GitHub or GitLab, the hook tool (lefthook, husky, pre-commit) and the stack, and fixes hook conflicts in clones and worktrees.

Goal: the expensive checks run on the developer's machine where they are free and fast, CI runs one cheap job that cannot be skipped, and production waits for that job.

## Install

```sh
# 1. skills CLI
npx skills add dxbh0517/skill-quality-gates

# 2. hub installer
git clone https://github.com/dxbh0517/dxbh-skills && ./dxbh-skills/install.sh quality-gates

# 3./4. manual: clone and symlink into your harness's skills folder
git clone https://github.com/dxbh0517/skill-quality-gates
ln -s "$PWD/skill-quality-gates/skills/quality-gates" ~/.claude/skills/quality-gates   # Claude Code
# or ~/.agents/skills/quality-gates, ~/.cursor/skills/quality-gates, ~/.codex/skills/quality-gates
```

## Triggers

Use when the user says "add pre-commit hooks", "lefthook", "husky isn't running", "CI is eating my Actions minutes", "minimal CI", "free GitHub plan has no branch protection", "gate production on CI", "run e2e against the preview", or "check migrations match the schema".

Not for designing staging, rollouts or migrations-on-deploy (release-flow), or the one-off PR-merge-deploy of a change (ship).

Works alongside [project-bootstrap](https://skills.dxbh.dev/skills/project-bootstrap), [release-flow](https://skills.dxbh.dev/skills/release-flow), [ship](https://skills.dxbh.dev/skills/ship) if installed; it does not need them.

## Requirements

- `git`
- `sh`
- Harnesses: Claude Code, Codex, Cursor, T3 Code.

## Privacy

`scripts/detect-stack.sh` prints providers, never credentials. Hook and CI templates run the repo's own checks plus a local secret scan; nothing is uploaded.

## Development

```sh
python3 tools/check_skill.py
bash tests/run.sh
```

## License

MIT
