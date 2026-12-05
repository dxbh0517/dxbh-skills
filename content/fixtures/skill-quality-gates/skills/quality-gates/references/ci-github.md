# GitHub Actions

## Minimal workflow rules

- `on: pull_request` and `push` to the default branch only; `concurrency` with
  `cancel-in-progress: true`; `timeout-minutes: 10`; `permissions: contents: read`.
- Pin actions by full commit SHA with a version comment; Renovate's
  `helpers:pinGitHubActionDigests` or Dependabot keeps them current.
- Toolchain: `jdx/mise-action` reads `mise.toml`; otherwise `actions/setup-node`
  with `node-version-file`, `actions/setup-python` with `python-version-file`,
  `actions/setup-go` with `go-version-file`, `dtolnay/rust-toolchain` or
  `rustup show` with `rust-toolchain.toml`.
- Cache via the setup actions' built-in cache; avoid custom caches that cost
  more time to restore than they save.
- No `pull_request_target` for code from forks; no secrets in this job.

## Free plan facts to check

- Private repos on the free plan have a monthly minutes allowance; public repos
  do not consume it. macOS and Windows runners consume minutes at a multiple
  of Linux; avoid them in the routine job.
- Branch protection and rulesets on **private** repos need a paid plan. On a
  free plan, required checks cannot be enforced on GitHub itself, so the gate
  moves to the host (see ci-other.md).
- Check current usage: `gh api /users/<user>/settings/billing/usage` or the
  organisation equivalent (the endpoint has changed over time; fall back to the
  Billing page).

## Useful extras that cost nothing

- "Automatically delete head branches" (repository setting).
- Squash-merge only, so `main` history is one commit per PR and merged-branch
  detection works with patch ids.
- Hosted Renovate/Dependabot runs outside your minutes.

## Self-hosted runner

Free and unlimited for private repos, but only works while the machine is on,
and any workflow on a public repo could run code on it. Use only for private
repos, with a dedicated user, no access to production credentials.
