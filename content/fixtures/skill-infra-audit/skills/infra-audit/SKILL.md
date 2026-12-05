---
name: infra-audit
description: Read-only audit of where a developer's or team's projects are deployed and how their environments connect - inventories git repos, hosting projects, databases, caches, queues, domains and integrations across providers (Vercel, Netlify, Cloudflare, Fly, Render, Neon, Supabase, PlanetScale, Upstash, AWS and unknown ones), builds a matrix of which environments share data or credentials, checks protection, backups, preview isolation, unused resources and cost risks, and writes a ranked findings report with a fix plan. Never changes anything and never reads secret values. Use when the user says "audit my hosting", "what's deployed where", "which environments share a database", "review my infrastructure", "inventory my Vercel/Neon/Supabase projects", "find previews pointing at production", or "what can I delete to save money". Not for fixing one project's environments (environment-model), cleaning the local disk (workspace-cleanup), or auditing app features (feature-audit).
---

# Infrastructure audit

Goal: one report that answers "what runs where, what touches production
data, what is unprotected, and what is unused", with evidence for each claim
and a prioritised plan. The audit itself changes nothing.

## Ground rules

- Read-only. Use list/get/describe calls only. If a tool or API only offers a
  write path to answer a question, stop and note it as "not checked".
- Never decrypt or print secret values. Compare by variable **name**, target
  environment, last-updated time, and hostname or endpoint id. Hostnames and
  resource ids are not secrets but can identify people: keep the report in the
  scratch directory unless the user asks to publish it.
- Prefer the user's existing, authenticated CLIs or connected tools (MCP
  servers) with the least-privileged token. If a call returns 403, record
  which permission is missing instead of escalating.
- State coverage honestly: which accounts, orgs and teams were seen, and
  which were not.

## Workflow

### 1. Scope

Ask (or infer from logged-in CLIs): git host accounts/orgs, hosting
accounts/teams, data providers and orgs (managed-by-host orgs count
separately), local code folders. Confirm before running anything that
lists more than one organisation.

### 2. Inventory

Per provider, use the read-only commands in
[references/provider-inventory.md](references/provider-inventory.md). For each
repo found locally, also run:

```bash
sh <this skill>/scripts/detect-stack.sh <repo>     # provider classes in local env files, hosting config, ORM
```

Collect into tables (names, ids, regions, plan, created/last-active dates):
repos → hosting projects (git-linked? production branch, runtime version,
domains, protection) → env var names per environment → data stores
(projects, branches/databases, protection, restore window, compute settings)
→ caches/queues → integrations and which projects they are connected to.

### 3. Build the shared-data matrix

For each project, one row per resource, one column per environment
(local, preview, staging/custom, production), naming the actual instance.
How to fill cells without secret values: [references/checks.md](references/checks.md#mapping-without-values).
Mark every non-production cell that names a production resource.

### 4. Run the checks

[references/checks.md](references/checks.md) lists each check with its
severity and evidence. The categories:

1. **Production data reachable from non-production** (local files, previews,
   build-time migrations, shared caches).
2. **Protection**: production database deletion/reset protection, deployment
   protection on previews, branch protection or an equivalent gate.
3. **Recovery**: restore window, off-provider backups, last successful backup,
   orphaned backup jobs pointing at retired hosts.
4. **Secrets**: production credentials in local files, committed history
   findings, loose key material on disk (paths only).
5. **Consistency**: runtime versions, production branch names, package
   managers, region of compute vs database.
6. **Waste and cost risk**: idle projects, unused integrations, fixed compute
   minimums that previews will inherit, no spend caps, preview resources
   without cleanup.
7. **Drift and leftovers**: config for hosts no longer used, integrations
   connected to the wrong store, duplicated manual variables shadowing
   integration-managed ones.

### 5. Write the report

Template: [assets/report-template.md](assets/report-template.md). Lead with
the five most severe findings in plain language, then the matrix, then the
per-project tables, then the plan ordered by risk reduced per hour of work.
Each finding: what, evidence (command or screen, ids), impact, fix, effort,
and whether the fix touches production. Put dashboard-only steps as numbered
click paths. Note costs of each fix and free-plan alternatives.

### 6. Hand off

Point each fix group at the skill that does it: environment-model
(isolation), secrets-hygiene (guards, rotation), release-flow (gates,
backups, staging), quality-gates (CI), workspace-cleanup (local disk),
project-registry (organisation). Do not start fixing inside this skill
unless the user asks; when they do, take a before-snapshot of every setting
you will change.

## Verify the report

- Every finding has evidence a reader can re-run.
- Nothing in the report or scratch files contains a secret value (grep the
  report for `://` with `@`, `sk_`, `ghp_`, `eyJ`, `-----BEGIN`).
- Coverage section lists what was not checked and why.
