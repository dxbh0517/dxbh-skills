# Responsive QA: skills.dxbh.dev

Run with the responsive-qa skill's runner (`scripts/run.mjs --mobile-bug --webkit`)
against `pnpm build && pnpm start` on 2026-11-29, with the catalog built from
`content/fixtures` (a snapshot of the seven skill repos taken the same day).
Screenshots stayed in the agent's scratchpad; the column keeps their file names.

- Chromium: 24 of 24 checks pass at 360, 390, 768 and 1440 px, no horizontal overflow,
  no clipped or off-screen content.
- WebKit: not run. The runner could not launch it on this host ("Host system is missing
  dependencies to run browsers"); run it on macOS or after `npx playwright install --with-deps webkit`.
- Advisory: on the file page the "View on GitHub" text link is under 44 px tall on phones.
  It sits in a row of meta text and has the file tree's 44 px links beside it.

Fixed during this run (first pass had 4 FAIL rows on /skills/signalbox): the install
picker's command line pushed past the screen at 360 and 390 (grid track without
`minmax(0, 1fr)`), and touch targets under 44 px on example buttons, tree links and
the theme switch.

| Page | Width | Engine | Result | Issues | Screenshot |
| --- | --- | --- | --- | --- | --- |
| / | 360×780 | chromium | pass | — | localhost-3210-chromium-360.png |
| / | 390×844 | chromium | pass | — | localhost-3210-chromium-390.png |
| / | 768×1024 | chromium | pass | — | localhost-3210-chromium-768.png |
| / | 1440×900 | chromium | pass | — | localhost-3210-chromium-1440.png |
| /skills/signalbox | 360×780 | chromium | pass | — | localhost-3210-skills-signalbox-chromium-360.png |
| /skills/signalbox | 390×844 | chromium | pass | — | localhost-3210-skills-signalbox-chromium-390.png |
| /skills/signalbox | 768×1024 | chromium | pass | — | localhost-3210-skills-signalbox-chromium-768.png |
| /skills/signalbox | 1440×900 | chromium | pass | — | localhost-3210-skills-signalbox-chromium-1440.png |
| /skills/ship/files/scripts/detect.py | 360×780 | chromium | pass | 1 small target(s) (advisory) | localhost-3210-skills-ship-files-scripts-detect-py-chromium-360.png |
| /skills/ship/files/scripts/detect.py | 390×844 | chromium | pass | 1 small target(s) (advisory) | localhost-3210-skills-ship-files-scripts-detect-py-chromium-390.png |
| /skills/ship/files/scripts/detect.py | 768×1024 | chromium | pass | 1 small target(s) (advisory) | localhost-3210-skills-ship-files-scripts-detect-py-chromium-768.png |
| /skills/ship/files/scripts/detect.py | 1440×900 | chromium | pass | — | localhost-3210-skills-ship-files-scripts-detect-py-chromium-1440.png |
| /try | 360×780 | chromium | pass | — | localhost-3210-try-chromium-360.png |
| /try | 390×844 | chromium | pass | — | localhost-3210-try-chromium-390.png |
| /try | 768×1024 | chromium | pass | — | localhost-3210-try-chromium-768.png |
| /try | 1440×900 | chromium | pass | — | localhost-3210-try-chromium-1440.png |
| /docs/conventions | 360×780 | chromium | pass | — | localhost-3210-docs-conventions-chromium-360.png |
| /docs/conventions | 390×844 | chromium | pass | — | localhost-3210-docs-conventions-chromium-390.png |
| /docs/conventions | 768×1024 | chromium | pass | — | localhost-3210-docs-conventions-chromium-768.png |
| /docs/conventions | 1440×900 | chromium | pass | — | localhost-3210-docs-conventions-chromium-1440.png |
| /nope | 360×780 | chromium | pass | — | localhost-3210-nope-chromium-360.png |
| /nope | 390×844 | chromium | pass | — | localhost-3210-nope-chromium-390.png |
| /nope | 768×1024 | chromium | pass | — | localhost-3210-nope-chromium-768.png |
| /nope | 1440×900 | chromium | pass | — | localhost-3210-nope-chromium-1440.png |

## Re-run after the panel fixes (2026-11-29)

`/` re-run with `scripts/run.mjs --mobile-bug` (Chromium) after the panel got a default
lit skill, receding unlit cords and a compact layout below 520px: pass at 360, 390, 768
and 1440, no overflow. At 360 and 390 the compact panel renders category labels at about
13px and titles at about 18px (was ~9px).
