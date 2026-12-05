# Running E2E against preview deployments

## Find the preview for this commit

| Host | How |
| --- | --- |
| Vercel | `vercel ls --environment preview --status READY -m gitCommitRef=<branch> --format json`, or the GitHub deployment/status the integration posts |
| Netlify | `netlify api listSiteDeploys` filtered by `commit_ref`, or `https://deploy-preview-<n>--<site>.netlify.app` |
| Cloudflare Pages | `wrangler pages deployment list --project-name <p>` (branch alias `<branch>.<project>.pages.dev`) |
| Render / Fly review apps | the URL the review-app workflow prints |
| Any GitHub-integrated host | `gh api repos/<o>/<r>/deployments?sha=<sha>` then its statuses' `environment_url` |

Wait until the deployment is READY and built from the commit you are testing.
Warn if it is not `HEAD`.

## Protected previews

- Vercel: "Protection Bypass for Automation" secret sent as header
  `x-vercel-protection-bypass` (plus `x-vercel-set-bypass-cookie: true` for
  browser navigation).
- Netlify: password or SSO; use a test-only password from the environment.
- Cloudflare Access: a service token (`CF-Access-Client-Id`/`-Secret`).

Read the token from the environment or a local env file; never echo it, never
put it in the test report or screenshots.

## Test data and rate limits

- Previews should have their own database (environment-model). E2E creates its
  own users with unique emails (`e2e+<run-id>@example.invalid`) and cleans up.
- Auth libraries rate-limit sign-ups and sign-ins per IP. Running the suite in
  parallel from one machine trips them. Options: run serially, raise limits in
  non-production through config, or pre-create users. Never disable limits via
  a request header a client could send.
- Do not run E2E against production unless it is a read-only smoke test.

## Reporting

Optionally post a commit status (`gh api repos/<o>/<r>/statuses/<sha> -f state=success -f context=local/e2e`).
It records that someone ran the suite; it does not prove it. Do not treat it as
a required check.
