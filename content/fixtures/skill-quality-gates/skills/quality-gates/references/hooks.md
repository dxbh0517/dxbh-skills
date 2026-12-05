# Git hook managers

| Tool | Good for | Install per clone/worktree | Config |
| --- | --- | --- | --- |
| lefthook | any language, monorepos, parallel commands | `lefthook install` | `lefthook.yml` |
| husky (+ lint-staged) | JS repos already using it | `husky` via `prepare` script | `.husky/*`, `lint-staged` in package.json |
| pre-commit | Python-heavy repos, many ready-made hooks | `pre-commit install --hook-type pre-commit --hook-type pre-push` | `.pre-commit-config.yaml` |

## Conflicts

- Git runs hooks from `core.hooksPath` if set, else `.git/hooks`. Husky sets
  `core.hooksPath=.husky/_` in the repo config, which all worktrees share.
  After switching to lefthook or pre-commit, unset it once per clone.
- Check with `git config --show-origin --get-all core.hooksPath`. A global
  hooksPath (in `~/.gitconfig`) disables repo hooks everywhere; ask before
  touching global config.
- Worktrees share hooks with their main clone (same common git dir). Installing
  in one installs for all; the hook still needs the tool binary on PATH.

## Make hooks fast and honest

- pre-commit: only `{staged_files}`; re-stage fixes (`stage_fixed: true` in
  lefthook, lint-staged does it by default).
- pre-push: run the same `check` task as CI plus integration tests. Use the
  task runner so pins match.
- Long hooks get skipped. If pre-push exceeds about two minutes, move the
  slowest part to CI or to the preview stage and tell the user.
- Secret scanning: `gitleaks git --staged --redact` (or `gitleaks protect`
  on older versions), or `detect-secrets` / `trufflehog` via pre-commit.
- Never make a hook depend on the network; offline commits must work.

## Emergency bypass

`git commit --no-verify` / `git push --no-verify` skip hooks. That is fine in
an emergency precisely because CI still runs. Do not add a CI-skip path.
