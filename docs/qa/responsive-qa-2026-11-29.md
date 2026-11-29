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

## Full-range sweep (after the dxbh mark change)

`layout-check.js` from skill-responsive-qa on 9 page types (home, skills index, two skill
pages, a Markdown file, a Python file, /try, /docs/conventions, 404) at 320, 360, 390, 430,
600, 768, 900, 1024, 1280, 1440, 1920, 2560, 3440×1440 and 3840 px, before and after a
scroll, plus the search palette at each width: 126 page × width checks, 0 overflow,
off-screen, clipped, tall-dialog or sticky-gap findings.

Fixed in this pass:

- **Large monitors:** the layout stayed at its 1440 size inside a 1360 px column, leaving
  small type in wide margins at 2560+. `html` now zooms by 1.15 / 1.3 / 1.6 from 1800 /
  2200 / 3000 px wide, each step also gated on viewport height (800 / 1000 / 1400 px) so
  short wide windows don't get oversized UI. Zoom multiplies `dvh`, so `body`'s min-height
  and the palette's max-height divide by `--zoom`.
- **File pages on phones:** "View on GitHub" wrapped onto two lines and was 43 px tall; the
  meta row now wraps between items, never inside them, and the link is 44 px.

Small-target advisories at desktop widths (≥ 768, no touch) are expected and not fixed.
Locked in by `tests/e2e/responsive.spec.ts`: no page overflow at 320/390/768/1024, the file
link at 320, and zoom + short page + palette fit at 1440×900, 1920×1080, 2560×1440,
3840×2160 and 3840×900. WebKit not run (host libraries missing).
