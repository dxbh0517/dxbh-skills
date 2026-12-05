<!-- README Development section (from the repo-create skill). Replace the
     commands with the repo's task runner; keep the headings. -->

## Development

Local work never touches hosted databases or production services: the app
runs against shared local services, and migrations reach staging and
production only through the deploy.

### Setup

```bash
<start local services>            # once per machine boot, e.g. docker compose -f <compose file> up -d --wait
<task runner> setup               # once per clone or worktree: deps, git hooks, own database, .env.local, migrate, seed
<task runner> dev                 # http://localhost:3000
```

### Everyday commands

| Command | Does |
| --- | --- |
| `<task runner> check` | lint, typecheck, unit and integration tests (same as pre-push) |
| `<task runner> e2e` | end-to-end tests against a local build |
| `<package manager> db:migrate` | create a migration (local only) |

### Environments

| Environment | Where | Data |
| --- | --- | --- |
| local | this machine | own local database per checkout/worktree |
| preview | one per pull request | its own database branch |
| staging | `staging` branch (if this project has one) | staging branch, schema + seed |
| production | default branch, after CI passes | production |

Setup history and the resources this project uses: `.project/setup-log.md`.
