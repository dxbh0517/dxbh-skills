# Gating production, other CI systems, unknown hosts

## Gate options by host

| Host | Option A: host waits for CI | Option B: deploy from CI only |
| --- | --- | --- |
| Vercel | Deployment Checks: production build runs, domain moves only when the named check passes (check plan availability) | disable Git auto-deploy for production (`git.deploymentEnabled` per branch), deploy with `vercel deploy --prebuilt --prod` from CI with a scoped token |
| Netlify | lock auto-publishing, publish from CI after checks; or deploy previews only and a build hook for production | `netlify deploy --prod` from CI |
| Cloudflare Workers/Pages | Pages: production branch builds; there is no built-in wait | `wrangler deploy` from CI only, Git integration off for production |
| Fly.io | none | `flyctl deploy` from CI with a per-app deploy token |
| Render | "auto-deploy after CI checks pass" setting where available | deploy hook URL called from CI |
| Container / VPS | none | CI builds and pushes an image; the server pulls on a signed tag or webhook |

Option B puts a deploy credential in CI. Scope it to one project, store it as a
protected/environment secret, and keep the verify job itself secret-free
(deploy is a separate job that `needs:` verify and runs only on the default branch).

## Bitbucket Pipelines

Small free minute allowance; one step, `max-time`, cache the package store.
Branch restrictions and merge checks exist on the free plan for some features;
verify on the plan page.

## Unknown CI

Apply the same shape: one job, triggered by PRs and the default branch, cancel
superseded runs, pinned toolchain, no secrets, typecheck + lint + unit tests.
