# CI budgets on free plans

Numbers change; confirm on the provider's pricing page before quoting them.
At time of writing (late 2026) the order of magnitude was:

| Provider | Free allowance (private repos) | Public repos | Branch protection on free |
| --- | --- | --- | --- |
| GitHub Actions | about 2,000 Linux minutes per month per account | free | not for private repos |
| GitLab.com | a few hundred compute minutes per month per namespace | reduced cost / free for public | yes |
| Bitbucket Pipelines | tens of build minutes per month | n/a | partial |
| CircleCI | a monthly credit allowance | similar | n/a (gate in GitHub/GitLab) |

## Budget formula

```
minutes per month ≈ pushes to PRs per month × minutes per run (rounded up per job)
```

A 3-minute job and 400 PR pushes a month is about 1,200 minutes, inside a
2,000-minute allowance. Matrix builds multiply this; macOS jobs cost about
10× Linux minutes.

## Ways to cut minutes

- Cancel superseded runs; skip docs-only changes with path filters.
- Do not build in CI what the host builds for every preview anyway.
- Move integration and E2E to pre-push and preview stages.
- Use hosted dependency bots, not scheduled workflows.
- Delete scheduled workflows that nobody reads (nightly backups that target a
  retired host are a common one).
