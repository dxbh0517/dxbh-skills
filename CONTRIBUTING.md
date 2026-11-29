# Contributing

Thanks for helping. This repo is the hub: the catalog (`skills.json`), the
installer (`install.sh`), and the kit every skill repo follows (`kit/`).
Each skill's own code lives in `dxbh0517/skill-<name>`.

## Where to go

- **A skill did the wrong thing, or you want to change one:** open an issue
  or PR on that skill's repo (linked from the table in
  [README.md](README.md)).
- **The installer, catalog or kit:** open it here.
- **A new skill:** see below.

## Reporting a problem

Open an issue with:

- the skill (if any) and the agent you used (Claude Code, Codex, Cursor,
  T3 Code and version),
- what you ran or asked for, what happened, and what you expected,
- relevant output, with tokens, emails, and private paths removed.

## Adding a skill

1. Create a repo `skill-<name>` (lowercase kebab-case) that follows
   [kit/CONVENTIONS.md](kit/CONVENTIONS.md): `skills/<name>/SKILL.md`,
   `skill.json`, `evals/triggers.json`, tests, and
   `tools/check_skill.py` copied verbatim from [kit/](kit/check_skill.py).
2. Make `python3 tools/check_skill.py` and the tests pass in that repo.
3. Open a PR here that adds an entry to [`skills.json`](skills.json) and a
   row to the **Skills** table in [README.md](README.md).

### What makes a good skill

- **The description triggers the skill.** Name the task and the words a
  user would say. Vague descriptions never fire, and broad ones fire when
  they shouldn't.
- **Write steps the agent can follow:** numbered phases, clear exit
  conditions, and defaults for every decision so the agent asks the user
  only when it has to.
- **Keep `SKILL.md` short.** Move rarely needed material into
  `references/` and link to it.
- **Scripts use the standard library only**, never print or store secrets,
  and fail cleanly when a login or file is missing.
- **No personal data:** no real emails, tokens, machine names, or private
  paths.

## Pull requests here

- Branch from `main` and keep each PR to one change.
- Explain what changed and how you tested it.
- Before opening, run what CI runs:

  ```bash
  python3 tools/check_manifest.py
  shellcheck install.sh tests/test_install.sh
  bash tests/test_install.sh
  ```

By contributing, you agree that your work is released under the
[MIT License](LICENSE).
