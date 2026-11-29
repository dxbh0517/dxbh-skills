# Security policy

## Scope

This repo holds the skill catalog and `install.sh`. Security problems here
include:

- `install.sh` overwriting or deleting files it didn't create, or following
  a manifest entry outside the checkout folder,
- the installer cloning from or linking to somewhere other than the repos
  listed in `skills.json`.

Skills themselves live in their own repos (`dxbh0517/skill-<name>`). Some
include scripts that run on your machine; for example, signalbox reads the
Claude Code and Cursor login tokens stored locally to query each vendor's
usage endpoint. Report a problem in a skill on that skill's repo, such as:

- a script that prints, logs, caches, or sends a token anywhere other than
  the vendor's own endpoint,
- skill instructions that lead an agent to leak secrets, bypass branch
  protection, or take destructive actions without the user's approval.

## Reporting a vulnerability

Do not open a public issue. Use GitHub's private vulnerability reporting on
the affected repo, for this repo
[here](https://github.com/dxbh0517/dxbh-skills/security/advisories/new),
and include the steps to reproduce and the impact.

You should hear back within 7 days. Fixes go to `main`; there are no
versioned releases of the hub to backport to.
