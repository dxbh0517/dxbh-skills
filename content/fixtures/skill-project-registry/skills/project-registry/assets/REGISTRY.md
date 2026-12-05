# Project registry

Code root: `<code-root>` · Updated: <YYYY-MM-DD> · Rule: one clone per repo, folder = repo name.

| Project | Tier | Path | Repo | Production URL | Hosting | Data (prod / preview / local) | Status | For |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| example-app | A | products/example-app | <host>/<owner>/example-app | https://example.com | <host> project `example-app` | Postgres `<project>` main / preview branches / local container · Redis prod / nonprod / local | active | own product |
| client-site | B | clients/acme/client-site | <host>/<owner>/client-site | https://acme.example | <host> project `client-site` | none | maintenance | Acme |
| old-tool | D | – (archived) | <host>/<owner>/old-tool | – | removed | dump in <backup location> | archived <date> | – |

## Shared infrastructure

| Thing | Where | Notes |
| --- | --- | --- |
| Local services | `infra/compose.yaml` | compose project `devservices` |
| Templates | `infra/templates/` | CI, hooks, task runner |
| Nonprod cache | <provider> `nonprod` | shared by all previews, key prefix per branch |

## Conventions

- Tiers: A product · B client/internal · C open source/personal · D dormant.
- New project checklist: folder under the right group, registry row, host topics, setup task, CI.
- Archive checklist: nothing unpushed, data exported or deleted, host archive, local clone removed, row updated.
