# Scaffolds: official CLIs, non-interactive

Run from the tier folder; `<dir>` is the new folder name. Every command
skips git init and dependency install where the CLI allows it, so the repo
gets the profile's default branch and the install happens once, under the
pinned package manager. Check `--help` of the resolved version if a flag is
rejected: generator flags change between majors. Pin a major in the profile
(`stacks.presets.nextjs.scaffold: "... create next-app@16 ..."`) when
reproducibility matters more than freshness.

`<create>` is `pnpm create`, `npm create --yes`, `bun create` or
`yarn create`; `<dlx>` is `pnpm dlx`, `npx --yes`, `bunx` or `yarn dlx`.

| Stack | Command | Hosting preset |
| --- | --- | --- |
| Next.js | `<create> next-app@latest <dir> --ts --eslint --tailwind --app --src-dir --import-alias "@/*" --use-pnpm --disable-git --skip-install --yes` (`--use-npm`, `--use-bun`, `--use-yarn` to match) | `nextjs` |
| Vite + React | `<create> vite@latest <dir> --template react-ts --no-interactive` | `vite` |
| Astro | `<create> astro@latest <dir> --template minimal --typescript strict --no-install --no-git --yes` | `astro` |
| SvelteKit | `<dlx> sv create <dir> --template minimal --types ts --no-add-ons --no-install` | `sveltekit` |
| Nuxt | `<dlx> nuxi@latest init <dir> --packageManager pnpm --no-install --gitInit false` | `nuxtjs` |
| Hono | `<create> hono@latest <dir> --template vercel --pm pnpm` (other templates: `cloudflare-workers`, `nodejs`, `bun`) | `hono` |
| Remix / React Router | `<dlx> create-react-router@latest <dir> --no-git-init --no-install --yes` | `react-router` |
| Expo | `<dlx> create-expo-app@latest <dir> --template blank-typescript --no-install` | none (mobile: release-flow's mobile reference) |
| FastAPI (uv) | `uv init --app <dir> && uv add --directory <dir> fastapi uvicorn && uv add --directory <dir> --dev pytest ruff` | `fastapi` (Vercel Python) |
| Django (uv) | `uv init --app <dir> && uv add --directory <dir> django && uv run --directory <dir> django-admin startproject config .` | none |
| Go | `mkdir <dir> && cd <dir> && go mod init github.com/<owner>/<name>` | none |
| Rust | `cargo new <dir> --vcs none` (`--lib` for a library) | none |
| Library (JS) | `mkdir <dir> && cd <dir> && pnpm init` then tsup/tsdown or plain `tsc` | none |

After scaffolding:

- Delete what the generator added that the profile replaces (for example a
  generator's own CI workflow, or a second lockfile).
- Keep the generator's `AGENTS.md`/`CLAUDE.md` if it writes one: it carries
  framework-version notes for agents.
- Do not add an ESLint/Prettier/Biome setup that differs from the profile's
  hooks; conventions-sync's hook config calls whatever the repo has.
