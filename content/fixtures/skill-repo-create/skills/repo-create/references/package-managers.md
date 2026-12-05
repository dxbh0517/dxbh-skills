# Package managers for a new repo

The project-bootstrap skill covers pinning and switching managers
in existing repos; this is only what a brand-new repo needs.

| Manager | Pin | Frozen install (CI) | New-repo notes |
| --- | --- | --- | --- |
| pnpm | `mise.toml` `pnpm = "10"` or `packageManager` in package.json | `pnpm install --frozen-lockfile` | pnpm 10 blocks dependency build scripts: list the ones you need under `pnpm.onlyBuiltDependencies` (Prisma, esbuild, sharp, ...). `pnpm-workspace.yaml` only for workspaces. |
| npm | `engines` + `.nvmrc`/mise for node | `npm ci` | commit `package-lock.json`; `npm pkg set` edits package.json non-interactively |
| bun | `mise.toml` `bun = "1"` | `bun install --frozen-lockfile` | text lockfile `bun.lock` (newer) vs binary `bun.lockb` (older): keep one |
| yarn | `packageManager: "yarn@4.x"` + corepack | `yarn install --immutable` | Berry: decide PnP vs `nodeLinker: node-modules` up front |
| uv | `.python-version` + `requires-python` | `uv sync --frozen` | `uv init --app` (service) or `--lib`; `uv run` for tasks |
| poetry | `pyproject.toml` | `poetry install --sync --no-root` | prefer uv for new projects unless the team standard is poetry |
| cargo | `rust-toolchain.toml` | `cargo build --locked` | commit `Cargo.lock` for binaries; libraries may omit it |
| go | `go` + `toolchain` lines in `go.mod` | `go mod download && go build ./...` | module path = repo URL |

Rules for a new repo:

- Exactly one lockfile, created by the first install in the setup step.
- The runtime version pinned to what the host runs (hosting-link sets the
  same major on the hosting project).
- ORM client generation in `postinstall` (or `setup`) so CI and fresh
  worktrees can typecheck after a bare install.
- `"private": true` for anything not meant for a registry.
