# Fly.io

`O` = organisation slug, `P` = app name. Fly has no git-connected previews;
the CI job deploys.

| Step | Command | Dashboard |
| --- | --- | --- |
| exists? | `flyctl apps list --org O --json \| jq -r '.[].Name' \| grep -x P` | |
| create | `flyctl apps create P --org O` then `flyctl launch --no-deploy --copy-config --name P` to write `fly.toml` | |
| region / runtime | `primary_region` in `fly.toml`; runtime from the Dockerfile (pin the same major as the profile) | |
| secrets | `flyctl secrets import --app P < file` (KEY=VALUE lines from a 0600 file) | App > Secrets |
| release command | `[deploy] release_command = "node scripts/migrate-on-deploy.mjs"` runs once per deploy before new machines start (release-flow) | |
| staging | a second app `P-staging` with its own secrets and database | |
| previews | review apps from CI (`superfly/fly-pr-review-apps` action) with their own database, destroyed on PR close | |
| gate on CI | deploy only from the CI job after checks (`flyctl deploy --remote-only` with a deploy token: `flyctl tokens create deploy --app P`) | |
| rollout | `[deploy] strategy = "canary"` or `"bluegreen"` | |
| domain | `flyctl certs add example.com --app P`, then DNS per `flyctl certs show` | App > Certificates |
| undo | `flyctl apps destroy P --yes` | |

Verify: `flyctl status --app P`, `flyctl secrets list --app P` (names), a
deploy from a failing CI run does not happen.
