# GitLab CI

- One `verify` job in `.gitlab-ci.yml`; `rules:` limiting it to merge request
  pipelines and the default branch; `interruptible: true` plus the project
  setting "auto-cancel redundant pipelines"; `timeout: 10m`.
- Toolchain: an image matching the pinned runtime (`node:24-slim`,
  `python:3.13-slim`) or install mise in `before_script`.
- Cache the package store keyed on the lockfile.
- No CI/CD variables marked for this job; protected variables only on
  protected branches.
- Free tier has a monthly compute-minute quota on GitLab.com shared runners
  that is smaller than GitHub's; group-level runners on your own machine are
  free but share the same caveats as self-hosted GitHub runners.
- Protected branches and "pipelines must succeed" for merge requests are
  available on the free tier, so GitLab can enforce the gate itself.
