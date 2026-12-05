---
name: repo-create
description: Create a new project's repository properly - local folder in the right tier with the profile's naming rule, scaffolded with the framework's official non-interactive CLI, default branch, .gitignore, .editorconfig, licence, README with a Development section, a conventional first commit - then the remote repo on GitHub (gh) or GitLab (glab) with visibility, description, topics, homepage, squash-only merges, automatic head-branch deletion, Renovate or Dependabot, security updates, PR template, optional CODEOWNERS, and branch protection or rulesets only where the plan allows. Idempotent, every remote step confirmed and verified. Use when the user says "create the repo", "init a new repo for this", "push this to a new GitHub repo", "set up the GitHub repo settings like my others", "scaffold a Next.js app in my products folder", or as step L1-L4 and G1-G8 of new-project. Not for hosting or databases (hosting-link, data-provision) or changing an existing repo's templates (conventions-sync).
---

# Repo create

Goal: a repository that looks like every other repo of the same tier, both
on disk and on the git host, created once and never half-configured.

Inputs come from the conventions profile (conventions-profile skill) and the
new-project answers: name, tier, client, purpose, stack, visibility. Without
new-project, run its planner for just these phases and follow the L* and G*
steps: `node <new-project>/scripts/plan.mjs --name <n> --tier <t> --format md`.

## Local

1. **Folder.** `<code_root>/<tier dir>/<folder>`; the name must match
   `naming.pattern` (lowercase ASCII, no spaces: database names, scripts and
   some tools break on anything else). Refuse to scaffold into a folder that
   exists; if it holds this project's `.project/setup-log.md`, it is a resume.
2. **Scaffold** with the framework's own CLI in non-interactive mode, with
   git init and install switched off (they come next, in the right order):
   [references/scaffolds.md](references/scaffolds.md). Record the generator
   version it resolved. Package-manager specifics (init, pins, frozen
   installs, lifecycle-script allow-lists):
   [references/package-managers.md](references/package-managers.md).
3. **git init** with the profile's default branch: `git init -b <branch>`.
4. **Base files** from [assets/](assets/README-development.md):
   - `.editorconfig` ([assets/editorconfig](assets/editorconfig)).
   - `.gitignore`: keep the scaffold's, append [assets/gitignore-base](assets/gitignore-base)
     lines that are missing (env files except examples, `.vercel`, OS files).
   - Licence per tier: OSI licence → `LICENSE` ([assets/LICENSE-MIT](assets/LICENSE-MIT)
     for MIT, with year and holder); `proprietary` → no LICENSE file,
     `"private": true` and `"license": "UNLICENSED"` in `package.json`, and a
     README line "All rights reserved"; `none` → nothing.
   - `README.md`: first line is the purpose; add the Development section from
     [assets/README-development.md](assets/README-development.md) filled with
     the task runner's commands and the local services it needs.
   - PR template ([assets/pull_request_template.md](assets/pull_request_template.md))
     when `git.pr_template`; `CODEOWNERS` (`* @<owner>`) when `git.codeowners`;
     Dependabot config ([assets/dependabot.yml](assets/dependabot.yml)) when the
     profile picks Dependabot (Renovate's config arrives with the templates).
5. Templates, task contract and first setup are **conventions-sync**'s job;
   do them before the first commit so the first commit already passes hooks.
6. **First commit**: `git add -A && git commit -m "<git.first_commit_message>"`.
   Let the hooks run. Confirm no env file is tracked
   (`git ls-files | grep -E '(^|/)\.env($|\.local)'` prints nothing).

## Remote

Confirm with the user before the first remote command; public repos need
their own explicit yes. Per host:
[references/github.md](references/github.md) or
[references/gitlab.md](references/gitlab.md). Order:

1. Check it does not exist (`gh repo view <owner>/<repo>`). If it exists and
   is empty and the user's, continue (resume); otherwise stop.
2. Create it **empty** (no README, licence or .gitignore from the host:
   they would conflict with the local first commit).
3. Settings: squash only, PR title as the squash message, delete head
   branches, wiki/projects off, topics from the tier.
4. Security: vulnerability alerts and automated security fixes.
5. Add `origin`, push the default branch, verify the remote head equals
   local `HEAD` and the host's default branch is right.
6. Dependency updates: give the hosted Renovate app access to the repo, or
   rely on the committed `dependabot.yml`.
7. Protection: rulesets only where the plan allows (public repos, or paid
   plans for private ones). On a free plan with a private repo, skip it and
   say so: production is gated by the hosting provider instead
   (hosting-link). Template: [assets/ruleset-default-branch.json](assets/ruleset-default-branch.json);
   apply it after the first CI run so the required check name exists.
8. Repo secrets and variables: none by default. CI here runs without
   secrets; add one only when a step needs it, from a 0600 file
   (`gh secret set NAME --repo <r> < file`), never with the value on the
   command line.
9. Homepage: set after hosting exists (`gh repo edit --homepage`).

Record each step in the setup log with its undo
(`gh repo delete <r> --yes` needs `gh auth refresh -s delete_repo`).

## Verify

`gh repo view <r> --json visibility,defaultBranchRef,squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,deleteBranchOnMerge,repositoryTopics,homepageUrl`
matches the profile, the first CI run is green, and project-doctor's
`git`, `files` and `github` groups pass.
