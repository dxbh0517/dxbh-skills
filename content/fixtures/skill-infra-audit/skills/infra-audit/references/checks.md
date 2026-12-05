# Audit checks

Severity: **critical** (production data or credentials reachable from
non-production, or no way to recover), **high** (likely incident or leak),
**medium** (risk or cost that grows), **low** (hygiene).

## Mapping without values

- Host variables: list names, targets and `updatedAt`. One variable applied to
  both Production and Preview is shared by definition.
- Integration-managed variables: the store's connection lists which
  environments receive them and whether preview branching is on.
- Sensitive values that cannot be read: compare the data provider's branch or
  endpoint list with the host's expectations; a provider with exactly one
  branch/database means every environment that has a URL points at it (unless
  the URL points at another provider entirely).
- Local files: `detect-stack.sh` provider classes; `--hosts` to compare endpoint ids.
- Build scripts: a `build` that runs a migration applies it to whichever
  database that environment's URL names.

## Checks

| # | Check | Severity if failing | Evidence |
| --- | --- | --- | --- |
| D1 | Preview and production use different databases | critical | matrix cell + branch list |
| D2 | Local env files hold no production database URLs | critical | detect-stack warnings |
| D3 | Builds do not migrate on preview, or previews have their own DB | critical | build script + target logic |
| D4 | Caches/queues/rate limits are not shared with preview | high | variable targets |
| D5 | Preview data policy is explicit (schema-only, scrubbed, or accepted raw copy) | high | branch parent; seed script |
| D6 | Previews cannot send real email or take live payments | high | variable names/targets (test vs live key prefixes are visible in names only if named so; otherwise ask) |
| P1 | Production database protected against delete/reset | high | provider flag |
| P2 | Preview deployments protected (auth) when they hold any real data | high | host protection setting |
| P3 | A production gate exists (required check, deployment check, or deploy-from-CI) | high | settings |
| R1 | Restore window ≥ 7 days for products with users | medium | provider setting |
| R2 | Off-provider backup exists and ran recently | high for products | job + last artifact date |
| R3 | No backup/monitor jobs pointing at retired hosts | medium | workflow files, schedules |
| R4 | A restore drill happened in the last quarter | medium | drill log |
| S1 | No production/backup env files on disk | high | paths |
| S2 | History scan findings triaged; live ones rotated | high | scanner report (redacted) |
| S3 | Signing keys and store credentials not loose in home folders | high | paths + permissions |
| S4 | CLI logins for retired providers removed | low | config folders |
| C1 | Runtime version matches across local pin, CI and host | medium | pins vs host setting |
| C2 | One package manager per repo | low | lockfiles |
| C3 | Compute region near database region | medium | regions |
| W1 | Idle projects/stores (no activity in N months) | low/medium (cost) | last active |
| W2 | Installed integrations with nothing connected | low | integration list |
| W3 | Fixed compute minimums that previews will inherit | medium (cost) | compute min/max |
| W4 | No spend cap or budget alerts on usage-billed services | medium | billing settings |
| W5 | Preview resources accumulate (no cleanup) | medium | count of preview branches/deployments |
| X1 | Integration connected to the wrong (idle) store | high | store connections |
| X2 | Manual variables that collide with integration-managed names | medium | name lists |

## Plan ordering

Order fixes by (severity × likelihood) ÷ effort. Typical first evening:
D1/D2/D3, P1, S1, then R2. Note which fixes need dashboard-only steps,
which change production (need the owner's go-ahead), and their cost.
