# Cloudflare (Workers and Pages)

New projects should use Workers (static assets + functions); Pages is still
supported. `A` = account id (from `wrangler whoami`; not a secret but keep
it out of public repos if you prefer), `P` = worker name.

| Step | Command | Dashboard |
| --- | --- | --- |
| exists? | `wrangler deployments list --name P` (fails when absent) | |
| create | first `wrangler deploy` creates it; set `name`, `main`, `compatibility_date`, `[assets]` in `wrangler.jsonc` | Workers & Pages > Create |
| git | Workers Builds: connect the repo in the dashboard (production branch, build command, preview builds per branch) | Worker > Settings > Builds |
| environments | `[env.staging]` and `[env.preview]` blocks in `wrangler.jsonc`, each with its own vars and bindings; deploy with `wrangler deploy --env staging` | |
| secrets | `wrangler secret put NAME --env production < file` | Settings > Variables and Secrets |
| previews | `wrangler versions upload` gives a preview URL per version; preview URLs are public unless Cloudflare Access protects them | Settings > Domains & Routes > Preview URLs |
| protection | Cloudflare Access application on the preview hostname (Zero Trust, free tier available) | Zero Trust > Access > Applications |
| gate on CI | deploy from CI after checks (`cloudflare/wrangler-action` with an API token scoped to this worker), and disable automatic production builds; or gradual deployments with `wrangler versions deploy` | |
| data | D1 (`wrangler d1 create P-prod`, separate `P-preview`), KV, R2, Hyperdrive for Postgres | Storage & Databases |
| domain | `routes`/`custom_domain` in `wrangler.jsonc` (DNS must be on Cloudflare) | Settings > Domains & Routes |
| undo | `wrangler delete --name P` | Settings > Delete |

Verify: `wrangler deployments list --name P`, `wrangler secret list --env production` (names), the preview hostname is behind Access.
