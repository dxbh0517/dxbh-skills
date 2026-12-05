# Read-only inventory commands per provider

Prefer `--json` output and write it to the scratch directory. These commands
list metadata; none of them should print secret values. Where a command can
print values (marked ⚠), use the names-only variant shown.

## Git hosts

```bash
gh repo list <owner> --limit 200 --json name,visibility,isArchived,pushedAt,defaultBranchRef,primaryLanguage
gh api repos/<o>/<r>/branches/<default>/protection            # 404/403 → none or plan does not allow
gh api repos/<o>/<r>/environments --jq '.environments[].name'
gh secret list -R <o>/<r>                                       # names only
glab repo list --per-page 100 ; glab api projects/<id>/protected_branches
```

## Vercel

```bash
vercel project ls --format json                                  # (CLI flags vary by version)
vercel api /v9/projects/<id>                                     # framework, node version, git link, protection, branch
vercel env ls --environment production                           # names + targets; never `env pull` for an audit
vercel api "/v6/deployments?projectId=<id>&target=production&limit=5"
vercel integration list --all --json                             # installed integrations and stores
vercel api /v1/storage/stores/<store_id>                         # store ↔ project connections, environments, deployment actions
```
⚠ `vercel env pull` writes values to disk; do not use it in an audit.

## Netlify

```bash
netlify sites:list --json
netlify api getSite --data '{"site_id":"<id>"}'
netlify env:list --context production --json | jq 'keys'       # ⚠ the raw command prints values; keep only the keys
```

## Cloudflare

```bash
wrangler whoami; wrangler deployments list; wrangler d1 list --json; wrangler kv namespace list; wrangler r2 bucket list
```
Bindings per environment live in the repo's wrangler config; diff them.

## Fly / Render

```bash
fly apps list --json; fly status -a <app>; fly secrets list -a <app>   # digests, not values
fly postgres list; fly volumes list -a <app>
render services list -o json   # or the Render API /v1/services, /v1/postgres
```

## Neon

```bash
neonctl orgs list; neonctl projects list --org-id <org> --output json
neonctl branches list --project-id <id> --output json            # protected, parent, created, compute
neonctl operations list --project-id <id>
```
Project settings include `history_retention_seconds`; computes show min/max CU.

## Supabase

```bash
supabase projects list; supabase branches list --project-ref <ref>
```
Management API `/v1/projects/<ref>` for region, plan, PITR add-on.

## PlanetScale

```bash
pscale database list --format json; pscale branch list <db> --format json
pscale backup list <db> main
```

## Upstash

```bash
upstash redis list --json        # region, plan, eviction, budget; never print passwords
upstash qstash list --json       # (command names vary by CLI version; or use the Developer API)
```

## AWS (RDS and friends)

```bash
aws rds describe-db-instances --query 'DBInstances[].{id:DBInstanceIdentifier,engine:Engine,public:PubliclyAccessible,backup:BackupRetentionPeriod,deletionProtection:DeletionProtection,multiAZ:MultiAZ}'
aws rds describe-db-snapshots --snapshot-type manual
```

## Unknown provider

Look for: a CLI with `list`/`describe`; an API with read-only token scopes;
the dashboard's export. Record what could not be listed.

## Local machine

```bash
sh detect-stack.sh <repo>     # for each clone
docker compose ls -a; docker ps -a
ls -la ~/.config | grep -iE 'railway|heroku|vercel|netlify|fly|supabase|neon'   # CLI logins (paths only)
```
