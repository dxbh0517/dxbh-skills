# GitLab with glab

`G/R` = group/project; `ID` = `$(printf %s G/R | jq -sRr @uri)` (URL-encoded path).

| Step | Command | Verify | Dashboard fallback |
| --- | --- | --- | --- |
| exists? | `glab repo view G/R` | | |
| create (empty) | `glab repo create G/R --private --description "<purpose>" --defaultBranch main` | `glab repo view G/R` | New project > Create blank project, untick "Initialize with a README" |
| merge settings | `glab api -X PUT projects/ID -f merge_method=ff -f squash_option=always -f remove_source_branch_after_merge=true -f only_allow_merge_if_pipeline_succeeds=true -f only_allow_merge_if_all_discussions_are_resolved=true` | `glab api projects/ID \| jq '{merge_method, squash_option, remove_source_branch_after_merge}'` | Settings > Merge requests |
| topics | `glab api -X PUT projects/ID -f topics=tier-product,client-x` | `glab api projects/ID \| jq .topics` | Settings > General |
| push | `git remote add origin git@gitlab.com:G/R.git; git push -u origin main` | `git ls-remote origin main` | |
| protect main | `glab api -X POST projects/ID/protected_branches -f name=main -f push_access_level=0 -f merge_access_level=40` (free on every plan) | `glab api projects/ID/protected_branches` | Settings > Repository > Protected branches |
| dependency updates | Renovate: invite the hosted Renovate bot or run it from a scheduled pipeline; GitLab's own dependency scanning needs Ultimate | | |
| delete (undo) | `glab repo delete G/R --yes` | | Settings > General > Advanced |

Differences from GitHub that change the plan:

- Protected branches and "pipelines must succeed" are free, so the git host
  can be the production gate; the hosting gate becomes optional.
- CI minutes on gitlab.com shared runners are limited per namespace; the
  quality-gates GitLab template keeps to one job.
- Vercel, Netlify and others connect to GitLab too; the hosting-link steps
  are the same with the GitLab URL.
