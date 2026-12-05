# Vercel

`P` = project name, `S` = team slug (`--scope S` on every command; the CLI
also respects the linked folder). Commands were checked against Vercel CLI
59; when a flag is rejected, read `vercel <cmd> --help` for the installed
version rather than guessing.

## Contents

- [Commands](#commands)
- [Deployment checks](#deployment-checks)
- [Staging as a custom environment](#staging-as-a-custom-environment)
- [Per-environment variables](#per-environment-variables)
- [Plan notes](#plan-notes)

## Commands

| Step | Command | Verify | Dashboard | Undo |
| --- | --- | --- | --- | --- |
| exists? | `vercel project inspect P --scope S` (exit 0 = exists) | | | |
| create | `vercel project add P --scope S` | `vercel project inspect P --scope S` | vercel.com/new (Import also connects git and deploys at once) | `vercel project remove P --scope S` |
| link folder | `vercel link --yes --project P --scope S` | `.vercel/project.json` exists and is git-ignored | | `rm -rf .vercel` |
| build settings | `vercel project update P --framework nextjs --node-version 24.x [--root-directory apps/web] --yes --scope S` | `vercel api /v9/projects/P --scope S \| jq '{framework, nodeVersion, rootDirectory}'` | Settings > Build and Deployment | same command with old values |
| git | `vercel git connect https://github.com/O/R.git --scope S` (run in the linked folder) | `vercel api /v9/projects/P --scope S \| jq .link` (repo, productionBranch) | Settings > Git | `vercel git disconnect --scope S` |
| production branch | defaults to the repo's default branch at connect time | `.link.productionBranch` | Settings > Environments > Production > Branch Tracking | |
| protection | `vercel project protection P --scope S` (show; standard protection is the default for new projects) | same | Settings > Deployment Protection | |
| automation bypass | `vercel project protection enable P --protection-bypass --scope S` (the secret is generated; never print it; copy it into `.env.local` from the dashboard by hand) | protection output lists a bypass | Deployment Protection > Protection Bypass for Automation | `vercel project protection disable P --protection-bypass --protection-bypass-secret <secret-from-file>` |
| skew protection | `vercel project protection enable P --skew --scope S` | protection output | Settings > Advanced | `... disable P --skew` |
| analytics | `vercel project web-analytics enable P --scope S`; `vercel project speed-insights enable P` (billed); `vercel project observability enable P` (Observability Plus, billed) | `vercel project inspect P` | Analytics tab | `... disable` |
| staging | see below | `vercel target list --scope S` | Settings > Environments > Create Environment | `vercel api /v9/projects/P/custom-environments/<id> -X DELETE --scope S` |
| rolling releases | `vercel rolling-release configure --enable --advancement-type=automatic --stage=10,5m --stage=50,10m --scope S` | `vercel rolling-release fetch --scope S` | Settings > Rolling Releases | `vercel rolling-release configure --disable` |
| domain | `vercel domains add example.com P --scope S`; `vercel domains inspect example.com --scope S` shows the DNS records | `vercel domains inspect` says valid; `curl -sI https://example.com` | Settings > Domains | `vercel domains rm example.com --scope S` |
| spend | none in the CLI | dashboard shows a limit | Team Settings > Billing > Spend Management | |

## Deployment checks

Production builds still run, but the production domain is assigned only
after the named checks pass (stage `deployment-alias`). This is the gate
for private repos on GitHub Free.

1. The check must exist on GitHub first: push once so the `verify` workflow
   runs (new-project step G7).
2. Dashboard (reliable): Settings > Deployment Checks > Add Checks > pick
   the GitHub check `verify` > Save.
3. CLI: `vercel project checks add P --check-name verify --requires build-ready --blocks deployment-alias --targets production --source '<json>' --scope S`.
   The `source` object for a GitHub check is version-specific; read
   `vercel project checks add --help` and the REST "create a check" docs,
   and fall back to the dashboard if it is rejected.
4. Verify: `vercel project checks P --blocks deployment-alias --scope S`
   lists it; then push a commit whose `verify` fails on a scratch branch
   merged to production only in a test project, or check the next
   production deployment's "Checks" panel.

Migrations in `vercel-build` run before this gate (release-flow covers
the consequences).

## Staging as a custom environment

```bash
umask 077; t=$(mktemp -d)
printf '%s' '{"slug":"staging","description":"Pre-production; tracks the staging branch","branchMatcher":{"type":"equals","pattern":"staging"}}' > "$t/body.json"
vercel api /v9/projects/P/custom-environments -X POST --input "$t/body.json" --scope S
rm -rf "$t"
vercel target list --scope S        # in the linked folder
```

Then: push a `staging` branch, add staging variables
(`vercel env add NAME staging`), and optionally a domain for staging. In
builds, `VERCEL_ENV` is `preview` and `VERCEL_TARGET_ENV` is `staging`;
release-flow's `migrate-on-deploy.mjs` handles that.

Without custom environments (Hobby): `vercel env add NAME preview --git-branch staging`
for each staging variable, and a fixed alias with `vercel alias set <url> P-staging.vercel.app`
after each staging deploy (or a domain assigned to the `staging` branch in
Settings > Domains).

## Per-environment variables

```bash
umask 077; t=$(mktemp -d)
for env in production preview staging; do
  openssl rand -base64 32 > "$t/v"
  vercel env add BETTER_AUTH_SECRET "$env" --sensitive --project P --scope S < "$t/v"
done
rm -rf "$t"
vercel env ls --scope S        # names and targets only
```

- `--sensitive` values cannot be read back (good); `--no-sensitive` for
  non-secret config such as `CACHE_PREFIX`.
- App/auth base URLs: production = the production domain; previews derive
  from `VERCEL_BRANCH_URL`/`VERCEL_URL` in code; local = `http://localhost:3000`
  in `.env.local`. One URL variable shared by production and preview sends
  preview logins back to production.
- Never add data or auth variables to `development`: `vercel env pull`
  would put them on every laptop and into every agent shell.

## Plan notes

Hobby: no deployment checks, custom environments, rolling releases or
password protection; spend management needs Pro. Pro: all of the above;
Observability Plus and Speed Insights bill by usage. Check the current plan
page before promising a feature.
