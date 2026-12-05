# GitHub with gh

`O/R` = owner/repo. Every command is safe to re-run unless noted.

| Step | Command | Verify | Dashboard fallback |
| --- | --- | --- | --- |
| exists? | `gh repo view O/R --json name` (exit 0 = exists) | | |
| create (empty) | `gh repo create O/R --private --description "<purpose>" --disable-wiki` (`--public` only after its own yes; org repos: `--team <slug>` optional) | `gh repo view O/R --json visibility,isEmpty` | github.com/new, no initial files |
| merge settings | `gh repo edit O/R --enable-squash-merge --enable-merge-commit=false --enable-rebase-merge=false --delete-branch-on-merge --enable-projects=false` | `gh repo view O/R --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,deleteBranchOnMerge` | Settings > General > Pull Requests |
| squash message | `gh api -X PATCH repos/O/R -f squash_merge_commit_title=PR_TITLE -f squash_merge_commit_message=PR_BODY --silent` | `gh api repos/O/R --jq '.squash_merge_commit_title'` | same page, "Default commit message" |
| topics | `gh repo edit O/R --add-topic tier-product --add-topic ...` | `gh repo view O/R --json repositoryTopics` | About (gear icon) |
| security | `gh api -X PUT repos/O/R/vulnerability-alerts --silent; gh api -X PUT repos/O/R/automated-security-fixes --silent` | `gh api repos/O/R/automated-security-fixes --jq .enabled` | Settings > Code security |
| push | `git remote add origin git@github.com:O/R.git; git push -u origin main` | `git ls-remote origin main` equals `git rev-parse HEAD` | |
| default branch | `gh repo edit O/R --default-branch main` (only if wrong) | `gh repo view O/R --json defaultBranchRef` | Settings > General > Default branch |
| Renovate access | `inst=$(gh api /user/installations --jq '.installations[] \| select(.app_slug=="renovate") \| .id'); rid=$(gh api repos/O/R --jq .id); gh api -X PUT /user/installations/$inst/repositories/$rid --silent` (org-owned: the org owner grants it) | `gh api /user/installations/$inst/repositories --paginate --jq '.repositories[].full_name'` | github.com/settings/installations > Renovate > Configure > Only select repositories |
| ruleset | `gh api -X POST repos/O/R/rulesets --input assets/ruleset-default-branch.json` | `gh api repos/O/R/rulesets --jq '.[].name'` | Settings > Rules > Rulesets |
| secret (rare) | `gh secret set NAME --repo O/R < file` | `gh secret list --repo O/R` (names only) | Settings > Secrets and variables > Actions |
| homepage | `gh repo edit O/R --homepage https://<domain>` | `gh repo view O/R --json homepageUrl` | About |
| delete (undo) | `gh repo delete O/R --yes` (needs `gh auth refresh -s delete_repo`) | | Settings > Danger zone |

## Plan limits that change the steps

- **Rulesets / branch protection on private repos need a paid plan**
  (Pro for personal repos, Team for organisations). On Free, skip G6 and
  gate production at the host (Vercel Deployment Checks, Netlify deploy
  locking, or deploy-from-CI). Public repos get rulesets on every plan.
- **Actions minutes**: private repos on Free have a monthly allowance;
  public repos do not consume it. quality-gates sizes the single CI job.
- **Auto-merge** needs required checks to mean anything; leave it off on
  Free private repos.

## Ruleset contents (assets/ruleset-default-branch.json)

Targets the default branch: pull request required (0 approvals for a
solo developer, raise for teams), required status check `verify` (rename to
the profile's `ci.check_name` before applying), no force pushes, no
deletion, linear history. Replace `verify` in the file first, or pass the
edited copy.

## Issue templates (only if `git.issue_templates`)

`.github/ISSUE_TEMPLATE/bug.yml` and `feature.yml` with a title prefix and
two or three fields; `config.yml` with `blank_issues_enabled: false`. Keep
them short; long forms go unfilled.
