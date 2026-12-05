# Render

Prefer a `render.yaml` Blueprint committed to the repo: it is the record of
the services and makes the setup repeatable. `W` = workspace, `P` = service.

| Step | Command / file | Dashboard |
| --- | --- | --- |
| exists? | `render services list -o json \| jq -r '.[].service.name' \| grep -x P` | |
| create | `render.yaml` with `services: - type: web, name: P, runtime: node, branch: main, buildCommand, startCommand, preDeployCommand, envVars` then New > Blueprint (the first sync needs the dashboard) | New > Blueprint |
| runtime | `NODE_VERSION` env var or `.node-version` | |
| secrets | `envVars: - key: NAME, sync: false` in render.yaml; values in the dashboard or an env group | Environment |
| migrations | `preDeployCommand: node scripts/migrate-on-deploy.mjs` (runs before the new version gets traffic) | |
| previews | `previews: generation: automatic` (paid) with `previewValue` per env var; preview databases via `previewPlan` | Settings > Previews |
| staging | a second service from the `staging` branch, or a separate environment in the workspace | |
| gate on CI | `autoDeployTrigger: checksPass` (deploy only after GitHub checks pass) | Settings > Auto-Deploy: "After CI checks pass" |
| domain | `domains:` in render.yaml or dashboard; DNS per the dashboard | Settings > Custom Domains |
| undo | delete the Blueprint and its services | Settings > Delete |

Verify: the service's events show deploys only after checks pass;
`render services list` shows the expected branch.
