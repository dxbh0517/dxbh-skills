---
name: project-registry
description: Organise many projects on one machine and one git account - a predictable folder layout grouped by audience, exactly one canonical clone per repo with script-safe folder names, a registry file listing each project's tier, environments, hosting and data resources, tiers that decide how much process each project gets, and a safe procedure to rename, move, archive or retire repos. Use when the user says "organise my projects folder", "I have too many repos", "make a project registry", "which projects need staging", "archive old repos", "rename my clone folders", "where should my code live", or "I keep editing the wrong clone". Not for cleaning disk space from worktrees and Docker (workspace-cleanup) or auditing cloud resources (infra-audit), though it reuses their output.
---

# Project registry

Goal: for any project, a person or agent can answer "where is the one clone,
what tier is it, where does it run, what data does it use, who is it for"
from one file, and the folder layout makes the answer obvious.

## Tiers

Tiers decide process. Assign with the user; activity and descriptions are
only a first guess.

| Tier | Examples | Environments | Gates |
| --- | --- | --- | --- |
| **A product** | has users or revenue | local, preview, staging, production | CI gate, gradual rollout, backups + drills |
| **B client / internal** | client sites, internal tools | local, preview (sign-off), production | CI gate, instant rollback |
| **C open source / personal** | libraries, portfolio, tools | local, CI, release | CI; release from tags |
| **D dormant** | no change in months, no users | none | archive on the host, remove local clone |

## Workflow

### 1. Inventory

- Local: every git checkout under the user's code folders, with remote URL
  (credentials stripped), default branch, last commit date, dirty state.
  workspace-cleanup's `audit-workspace.sh` flags duplicate clones (same
  remote, or same first commit under different remotes after a rename).
- Per repo: `sh <this skill>/scripts/detect-stack.sh <repo>` for stack,
  hosting and data providers.
- Host side: repo list from the git host (archived flag, last push),
  hosting projects, data stores. Reuse an infra-audit report if one exists.

### 2. Propose a layout

```
<code-root>/                 short path, no spaces, on the fast/large disk
├── products/                tier A
├── clients/<client>/        tier B (one folder per client if several repos)
├── oss/                     tier C
├── infra/                   shared local services, scripts, templates
└── REGISTRY.md              the registry (or registry.yaml + generated .md)
```

Variations are fine (by language, by organisation); what matters is one
rule the user can state in a sentence. Folder name = repo name, lowercase,
ASCII, no spaces: spaces and accents break shell scripts, database name
derivation and some tools.

### 3. Move and rename safely

Before moving or renaming a clone, find everything that stores its absolute
path, or it breaks silently:

| Holder | Check | Fix |
| --- | --- | --- |
| git worktrees of this clone | `git worktree list` | `git worktree repair` after moving (run in the main clone with new worktree paths, or in each worktree) |
| agent tool projects (T3 Code, Claude Code, Codex, Cursor) | each tool's project list | repoint the project in the tool |
| editor workspaces, terminal bookmarks | – | reopen |
| compose files with bind mounts, systemd units, cron | `grep -r <old path>` in those configs | update paths |
| per-checkout databases named after the folder | ensure-db naming | rename the database or re-run setup |
| symlinks | `find <root> -maxdepth 2 -type l` | recreate |

Move with `mv` on the same filesystem (fast, atomic). Never move a clone
that has running dev servers or agents; check first. Show the full move
plan and get approval before running it.

### 4. Remove duplicates

A second clone is deleted only when: it has no modified or untracked files,
no stash, no commits missing from the remote, no worktrees, and no tool
points at it. Otherwise list what it holds and let the user decide. Never
delete the one an agent tool uses until the tool is repointed.

### 5. Archive dormant repos

1. Push everything; confirm nothing is unpushed (`git log --branches --not --remotes`).
2. Note any live deployment or data store; decide to keep, export, or delete
   them (infra-audit lists them).
3. Archive on the host (`gh repo archive <owner>/<repo>`, or GitLab
   "Archive project"). Reversible.
4. Remove the local clone only after the archive succeeded and step 1 was clean.

### 6. Write the registry

Template: [assets/REGISTRY.md](assets/REGISTRY.md). One row per project:
tier, local path (relative to the code root), repo, production URL, hosting
project, data resources per environment, status, owner/client. Optional
machine-readable `registry.yaml` ([assets/registry.yaml](assets/registry.yaml))
for scripts; generate the Markdown from it if both exist. Host-side labels
(GitHub topics `tier-product`, `tier-client`, `client-<name>`) make
`gh repo list --topic tier-product` a live view of the same thing.

The registry holds names, URLs and ids, never credentials.

### 7. Keep it current

Add "update the registry" to the checklist for creating, archiving or
re-hosting a project, and re-run the inventory quarterly. If an agent tool
reads instructions from a home-level file (AGENTS.md, CLAUDE.md), point it at
the registry so agents open the canonical clone.

## Hand-offs

Disk cleanup after the reorganisation: **workspace-cleanup**. Cloud-side
inventory: **infra-audit**. Bringing each repo up to the standard:
**project-bootstrap**.
