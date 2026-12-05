---
name: quality-gates
description: Set up local-first quality gates - git hooks that run the real checks (format, lint, secret scan on commit; typecheck, tests and schema-drift on push) plus one small CI job that stays inside free CI minutes and still blocks broken code from reaching production, even on plans without branch protection. Detects GitHub or GitLab, the hook tool (lefthook, husky, pre-commit) and the stack, and fixes hook conflicts in clones and worktrees. Use when the user says "add pre-commit hooks", "lefthook", "husky isn't running", "CI is eating my Actions minutes", "minimal CI", "free GitHub plan has no branch protection", "gate production on CI", "run e2e against the preview", or "check migrations match the schema". Not for designing staging, rollouts or migrations-on-deploy (release-flow), or the one-off PR-merge-deploy of a change (ship).
---

# Quality gates

Goal: the expensive checks run on the developer's machine where they are
free and fast, CI runs one cheap job that cannot be skipped, and production
waits for that job.

## Where each check runs

| Check | pre-commit (seconds) | pre-push (≤ ~2 min) | CI (one job) | Preview | After deploy |
| --- | --- | --- | --- | --- | --- |
| format + lint (staged files) | ✓ | | | | |
| secret scan (staged) | ✓ | | (optional history scan) | | |
| typecheck | | ✓ | ✓ | | |
| unit tests | | ✓ | ✓ | | |
| integration tests (local DB) | | ✓ | only if free services are cheap | | |
| schema vs migrations (`db:check`) | | ✓ | ✓ if it needs no DB | | |
| build | | | usually skip: the host builds every preview | ✓ | |
| E2E | | | | ✓ from a machine or CI against the preview URL | smoke |
| health / error-rate | | | | | ✓ host alerts |

Hooks can be skipped (`--no-verify`) and only run where installed; CI is the
one gate that cannot be skipped. That is why CI exists at all here.

## Workflow

### 1. Detect

```bash
sh <this skill>/scripts/detect-stack.sh [project-dir]
git config --show-origin --get-all core.hooksPath     # who owns the hooks
```

Read [references/hooks.md](references/hooks.md) for the hook tool, then the
CI reference for the detected host: [references/ci-github.md](references/ci-github.md),
[references/ci-gitlab.md](references/ci-gitlab.md), or
[references/ci-other.md](references/ci-other.md) (Bitbucket, self-hosted,
unknown). Budget numbers: [references/free-tiers.md](references/free-tiers.md).

### 2. Hooks

- Choose by ecosystem: **lefthook** (any language, single binary, parallel),
  **husky + lint-staged** (JS teams already on it), **pre-commit** framework
  (Python-heavy repos). Do not run two managers.
- Templates: [assets/lefthook.yml](assets/lefthook.yml),
  [assets/pre-commit-config.yaml](assets/pre-commit-config.yaml).
- Keep pre-commit under a few seconds: staged files only, fixers re-stage.
- pre-push runs the repo's `check` task (project-bootstrap contract). If it
  needs local services, fail with the exact command to start them; never
  skip silently.
- Install per clone **and** per worktree via the `setup` task. If an old tool
  left `core.hooksPath` (husky sets `.husky/_`), the new manager's hooks never
  run; reset it (`lefthook install --reset-hooks-path` or
  `git config --unset core.hooksPath`) and tell the user why.

### 3. One CI job

Templates: [assets/verify-github.yml](assets/verify-github.yml),
[assets/verify-gitlab.yml](assets/verify-gitlab.yml).

- Triggers: pull/merge requests and pushes to the default branch only.
- Cancel superseded runs, short timeout, read-only token, **no secrets**.
- Toolchain from the repo's pins (mise action, `setup-*` with version files).
- Pin third-party actions to commit SHAs and let a dependency bot bump them.
- Steps: frozen install, typecheck, lint, unit tests (and `db:check` if it
  needs no database). Remove CI builds that duplicate the host's preview build.
- Estimate minutes: runs per month × minutes per run, against the plan's
  allowance (public repos are usually free). Show the user the number.

### 4. Gate production without paid branch protection

Pick per host (details in [references/ci-other.md](references/ci-other.md)):

1. **Host waits for the CI check** before assigning the production domain
   (for example Vercel Deployment Checks). Build still happens; traffic waits.
2. **Deploy from CI**: production deploys only from the CI job after checks
   pass, with a deploy token scoped to that one project. Turn off the host's
   automatic production deploys.
3. **Protected branches / required checks** where the plan offers them
   (GitHub public repos, paid private; GitLab protected branches).

Note any migration that runs in the build: it executes before the gate in
option 1. Hand that to **release-flow** (migrations must then be
backward-compatible).

### 5. E2E against previews

See [references/e2e-against-previews.md](references/e2e-against-previews.md):
find the preview URL for the commit, pass the host's protection-bypass token
from the environment (never print it), run the suite with `BASE_URL`, and
optionally post a commit status such as `local/e2e`. A status posted from a
laptop is an **attestation**, not a gate: anyone with a token can post it.
Say so to the user.

### 6. Schema drift check

`db:check` fails when the schema file and migrations disagree. Tool-specific
commands and the shadow-database caveat: [references/schema-drift.md](references/schema-drift.md).

### 7. Verify

On a scratch branch: commit a file with a lint error (pre-commit blocks),
a fake secret like `AKIA` + 16 characters (secret scan blocks), push a
failing unit test (pre-push blocks), then push with `--no-verify` and see
CI fail. Revert the scratch branch afterwards. Report the timing of each hook.

## Dependency updates without CI minutes

Hosted Renovate or Dependabot open PRs without using your minutes; each PR
gets the same CI job and a preview. Template: [assets/renovate.json](assets/renovate.json).
Group minor/patch updates weekly so the PR count stays low.

## Safety

Do not change repository settings (branch protection, required checks,
host deployment checks) without the user's go-ahead. Do not add secrets to CI.
