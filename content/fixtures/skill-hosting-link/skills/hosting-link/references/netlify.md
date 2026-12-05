# Netlify

`S` = team (account) slug, `P` = site name.

| Step | Command | Dashboard |
| --- | --- | --- |
| exists? | `netlify api getSite --data '{"site_id":"P.netlify.app"}'` or `netlify sites:list --json \| jq -r '.[].name'` | |
| create + link | `netlify sites:create --name P --account-slug S` then `netlify link --name P` | Add new site > Import an existing project |
| git | `netlify init` (interactive; connects the repo and writes build settings) or dashboard | Site configuration > Build & deploy > Repository |
| build settings | `netlify.toml`: `[build] command`, `publish`, `[build.environment] NODE_VERSION = "24"` | Build & deploy > Build settings |
| production branch | `netlify.toml` cannot set it; dashboard | Build & deploy > Branches and deploy contexts |
| env per context | non-secret config: `netlify env:set NAME value --context production`; secrets: the dashboard (the CLI takes values as arguments, which land in shell history and the process list) | Site configuration > Environment variables (scopes + deploy contexts) |
| protection | Password/SSO protection for deploy previews (paid) | Site configuration > Access & security > Visitor access |
| gate on CI | no native "wait for GitHub check"; options: stop auto publishing (`netlify api lockDeploy`) and publish from CI after checks (`netlify deploy --prod`), or Deploy notifications + manual publish | Deploys > Stop auto publishing |
| staging | a branch deploy for `staging` with branch-specific env (`--context branch:staging`) | Branches and deploy contexts > Branch deploys |
| database | Netlify DB (Neon) extension, or direct provisioning (data-provision) | Extensions |
| domain | `netlify domains:add` is not available in every CLI version; dashboard | Domain management |
| undo | `netlify sites:delete P` | Site configuration > Danger zone |

Verify: `netlify status`, `netlify env:list --context production` (names),
a deploy preview URL that requires protection.
