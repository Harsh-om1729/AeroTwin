# AeroTwin design system: Glassmorphism 2.0 in white glass, warm stone and copper

Source of truth for the dashboard's look, built from `AeroTwin_Glassmorphism_Implementation_Plan.md`.
- Tokens: `dashboard/src/styles/tokens.css`
- Glass levels and the ambient canvas: `glass.css`
- Motion: `motion.css`
- Everything else: `dashboard/src/index.css`

## Palette
| Role | Token | Value |
|---|---|---|
| Warm stone canvas | `--bg-0`, `--bg-1` | `#EBE6E3`, `#F3EFEC`; copper, rose and cool-grey light sources behind the glass |
| White frosted glass | `--glass-1`, `--glass-2`, `--glass-tile` | 46-54% alpha white, plus the bright `--sheen` and a white `--rim` edge |
| Charcoal ink | text, `--line-*` | text `#1D2433`, `#4A5061`, `#5F6472`; hairlines `rgba(29,36,51,.08/.13/.22)` |
| Copper | `--accent`, `--accent-grad` | `#9C4B17` for text, icons and links; the `#E8955B` to `#C98B8F` gradient for bars and fills |
| Dusty rose | `--accent-2` | `#8A5163`: secondary details |
| State | `--go`, `--caution`, `--nogo` | `#0B7556`, `#8C5C00`, `#BB2D48` |
| Helpers | `--track`, `--popover` | unfilled bars and segment tracks; tooltips, toasts and phone bars |

- Every text colour measures at least 4.5:1 on the bare canvas, the worst case. Caution is a warm amber-brown, because darkened yellow turns olive. It is still clearly different from the redder copper accent.
- **The Fleet hero is the one dark card.** `.glass-stage.hero` in `index.css` redefines the tokens (light text, `#F0A36B` copper, the original bright state colours) over near-black glass with a copper glow. Anything inside it uses the dark values automatically.
- Components never write theme colours directly. Use the tokens, so the hero override keeps working.

## Surfaces
| Level | Class | Used by |
|---|---|---|
| L0 canvas | `body` + `.app-ambient` | warm `--bg-0`, soft light sources, masked white 48px grid |
| L1 rail | `.glass-rail` | sidebar |
| L2 stage | `.glass-stage` | Fleet hero, the large Twin Replay charts, boot card |
| L3 tile | `.glass-tile` (also `.panel.kpi`) | KPI cards |
| L4 module | `.glass-module`, `.panel` | aircraft cards, page panels |
| Inset | `.glass-well` | sparklines, radar scope, inner wells. Never blurs |

- Only top-level surfaces blur.
- Never put `opacity`, `filter` or `mask` on an ancestor of a glass surface, because it switches the blur off. Animate the surface itself.

## Status colour
`ui/statusTheme.js` maps the `decision` field to `--status` and `--status-tint`. The ring, badge, chip, hairline, sparkline and glow on an aircraft card all read from it. GO, CAUTION and NO-GO are the only state colours (`--go`, `--caution`, `--nogo`) and always appear with a text label.

## Deviations from the plan, with reasons
- **The palette replaces the plan's navy, cyan and violet**, at the owner's request. It was first dark aubergine and marigold, and is now light white glass and copper, modelled on a reference the owner chose.
- **Chart series keep the validated palettes in `util.js`** instead of reusing go, caution and nogo. Status colours stay reserved for state. Re-run the dataviz validator with `--mode light --surface "#f4f1ef"` after any change. Every set passes all checks (closest CVD pair dE 9.6, all at least 3:1). Charts still keep their legends.
- **The aircraft grid uses explicit 4/3/2/1 breakpoints.** The plan's `minmax(300px, 1fr)` gives only 3 columns at 1440px.
- **The page entrance is transform-only on the route outlet.** Each surface fades in itself, so the blur never drops out.
- **Phone navigation is a bottom tab bar**, one of the plan's two options.
- **Fonts are the faces the project already self-hosts** (Onest, Bricolage Grotesque, JetBrains Mono), as plan §2 allows.
- **A faint state light behind the glass on Twin Replay** (`html[data-sky]`) was kept from the previous design.

## Charts
Shared values are in `ui/chartTheme.js`. Global Recharts overrides in `index.css` give every chart horizontal grid lines only, no axis lines and mono 11px ticks. Heatmaps use the sequential warm-white-to-copper scale `heatScale()`, with dark labels on light cells and white labels on dark cells. Misdiagnoses in the confusion matrix also carry a NO-GO outline.

## Motion
- Ease: `--ease-out`.
- Durations: `--t-fast` 150 ms, `--t-base` 240 ms, `--t-slow` 600 ms.
- Entrances: cards fade up with a 40 ms stagger.
- Nav: the indicator slides between items.
- Loops: radar sweep 6 s; pulses only on live status and NO-GO.
- `prefers-reduced-motion` stops loops and count-ups.

## Simple and Detailed views
- A **Simple / Detailed** switch sits at the top of every page (`ui/viewMode.jsx`, state in `ui/viewContext.js`). Simple is the default, and the choice is remembered per browser.
- **Simple** is for beginners:
  - plain page names and instructions, and plain wording for the replay's sensors, events and toasts
  - a "how to read this page" guide on the Fleet page
  - a 4-step story and a glossary on How it works
  - four plain results, one chart and an honest-limits box on the accuracy page
- Advisor reasons and fault names are translated by `ui/plain.js`, which keys off the exact backend strings. Anything it doesn't recognise is shown unchanged.
- **Detailed** shows the full engineering dashboard, unchanged.
- Rule: Simple view may hide detail, but never changes a number or hides a limitation. The "simulated data" caveat and the real-flight result (AUC 0.51) appear in both views.
