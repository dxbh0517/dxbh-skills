# skills.dxbh.dev design

The owner set the direction: a precise "operations console / switchboard" feel for a
catalog of orchestration, routing and project-setup skills, distinct from ui.dxbh.dev, with strong
monospace for commands and triggers, a restrained palette with one signal accent,
dense but calm layout, light and dark themes, and reduced motion honoured. This file
records the specifics chosen inside that direction and why.

## The idea

The catalog is a switchboard. Every skill is a jack; every `works_with` link in a
skill's `skill.json` is a patch cord. The workflow graph is drawn as that patch
panel (rows of jacks, cords looping out to the right), it sits beside the hero, and
hovering or focusing a skill lights its cords in the signal colour; on the home page the most connected skill (New Project since the project-setup skills were added) is lit by default and unlit cords recede to a faint trace. The same panel
reappears on each skill page with that skill's cords lit ("Where it plugs in").

Why an arc diagram rather than a node-link layout: it is deterministic from the data
alone (`lib/graph.ts`, no runtime library), it never draws a cord through another
skill, it stays readable at 360 px because rows stack, and it reads as patching, not
as a generic network blob.

## Palette (OKLCH, `app/styles/tokens.css`)

| Role | Light | Dark | Why |
| --- | --- | --- | --- |
| Paper | `92.5% 0.007 215` | `17.5% 0.012 232` | Enamel grey of an equipment panel, not white and not cream |
| Panel (cards, frames) | `96% 0.005 215` | `21.5% 0.013 232` | Raised surfaces are lighter than the ground in both themes |
| Ink | `21% 0.014 232` | `93% 0.008 215` | Slate, tinted toward the paper hue |
| Muted | `44% 0.014 230` | `73% 0.012 220` | Labels and captions; 5.5:1 or better on paper |
| Signal accent | `80% 0.165 75` | `82% 0.15 76` | Railway "caution" amber: one lamp on the panel |
| Accent text / focus | `48–50% 0.12–0.16 60–62` | `83% 0.14–0.15 76` | Darker amber where it must pass 3:1 or 4.5:1 on light paper |

The accent is a signal, never a fill: the primary copy button, the lit cords and
jacks, active tab and nav underlines, the top tester result, and the focus ring.
Hues never move between themes; dark values are re-derived, not inverted. Code
highlighting uses shiki's CSS-variables theme mapped to `--code-*` tokens so code
follows the theme with no second stylesheet.

Amber was checked against crowded neighbours: warm orange (hue 30–50) and green (140–160)
are both taken by many catalog themes; amber on a cool grey panel at mid lightness is not.

## Type

- **Rethink Sans 700** for display and the wordmark: a compact grotesk with enough
  character at 4rem to carry the hero without a decorative face.
- **IBM Plex Sans 400/600** for body and labels: engineered, very legible at 14–16 px,
  and the family's mono twin keeps commands and prose on one grid.
- **IBM Plex Mono 400** only for literal text a user types or reads as code: install
  commands, trigger phrases, file paths, versions and requirements. Labels, table
  heads and nav stay in the body face, sentence case, untracked.

All three load through `next/font` (self-hosted, `display: swap`, metric fallbacks), so
fonts cause no layout shift.

## Layout

- Container capped at 1360 px; 48/24/16 px gutters at desktop, tablet and phone.
- Hero: left-biased headline, the two-sentence pitch and the installer command (the one
  primary control), with the patch panel beside it; it stacks under 64rem.
- Catalog: each category is a rail on the left (name and one line) beside its cards; on
  narrow screens the rail sits above. Cards carry title, version, tagline, harness chips
  and two trigger phrases, and the whole card is the link.
- Skill page: header with a facts strip (`<dl>`), then install, triggers, SKILL.md, files
  and changelog in the main column, with a rail for related skills, the compact tester
  and the lit panel. Frontmatter is a small table, never raw YAML.
- Seams vary on purpose: hairlines between categories, a tinted band for the tester,
  a heavy top rule over the three-part standard.

## Interaction

- Search palette on ⌘K, Ctrl K or `/`: a native `<dialog>` (focus trap and Escape for
  free) with the ARIA combobox and listbox pattern.
- Install picker: ARIA tabs with arrow, Home and End keys; copy buttons announce
  "Copied to clipboard" in a live region.
- Theme: follows `prefers-color-scheme` until the switch is used, then `data-theme` on
  `<html>` is persisted in `localStorage` and applied before first paint.
- Motion is state only: colour and opacity fades at 120–220 ms, the palette's 6 px
  settle, the tester's meter bars (transform). All of it collapses under
  `prefers-reduced-motion: reduce`.
- Every control has an instant `:focus-visible` ring and reaches 44 px on touch screens.

## The mark

`public/logo.svg` (also `app/icon.svg` and the generated apple touch icon): the dxbh.dev
mark (cobalt tile cut on two corners, holding a geometric capital "D") with a small blocky
"S" for skills outside the tile in the bottom-right notch, where ui.dxbh.dev puts its "UI"
tag. The S's outer corners are cut at 45° like the D's so it doesn't read as a 5. An
amber patch cord runs inside the D's stroke along its centreline, from a jack at the top
of the stem round the chamfered bowl to a jack at the bottom: the connection motif of the
site's patch panel and of the first mark. It is a deeper amber (#d98b16) on the light tile
so it holds up on the white D at favicon size. The mark
ties the site to the dxbh family; the page itself keeps the switchboard palette.

## Checked with

Hallmark's `sloplint` static tier (0 FAIL, 0 REFLEX; dismissals and answers are stamped at
the top of `app/globals.css`), the responsive-qa runner (`docs/qa/`), and the Playwright
suite in `tests/e2e`.

- Phone panel: below 520px a compact build-time layout (48px rows, tighter arcs) replaces the wide one, because a horizontally scrolling frame hides half the cords behind a swipe while a compact panel shows the whole graph with labels at 12px or more.
