# Pulse — frontend

Interactive frontend for Pulse, built from `pulse-mockups/` per `PULSE_BUILD_HANDOFF.md`.

## Running it

Open `index.html`. That's it — no build step, no install, no dev server.

Everything is plain HTML, CSS and ES5-compatible JavaScript loaded through classic
`<script>` tags, so it works straight off the filesystem (`file://`). Verified in
Chrome: all routes render, `localStorage` persistence works, no console errors.

Serving it over HTTP works identically if you'd rather (`npx serve .`, `python -m http.server`, …).

## Stack

Plain HTML/CSS/JS, per instruction — no React, no Vite, no bundler. Where the
handoff named a React-specific tool, the equivalent here is:

| Handoff | Here |
|---|---|
| React Router | hash router (`js/router.js`) — `#/dashboards/food-cost-operations` |
| React Context / Zustand | `js/state.js`, a single mutable store with subscribers |
| lucide-react | inline SVG in `js/icons.js`, lifted from the mockups |
| Tailwind + tokens | CSS custom properties in `css/tokens.css` |

**Hash routing** rather than clean paths: clean paths need a server rewriting every
URL to `index.html`, which would break the "just open the file" property. Every route
in the handoff table exists, just prefixed with `#`.

## Layout

```
index.html          app shell — header, sidebar mount, palette, profile menu, toasts
css/tokens.css      design tokens + the stubbed dark palette
css/shell.css       header, sidebar (incl. collapsed rail + tooltips), palette, menu, toasts
css/pages.css       page styles ported from the mockups, scoped per page (.pg-*)
js/util.js          DOM + formatting helpers, HTML escaping, seeded PRNG
js/icons.js         inline SVG icon set
js/charts.js        data-driven SVG chart generators + the shared widget renderer
js/fixtures.js      all mocked data
js/state.js         mutable app state; sidebar + theme persist to localStorage
js/router.js        hash router
js/shell.js         shell behaviour
js/palette.js       command palette
js/pages/*.js       one module per route
js/app.js           boot
```

Each page module calls `Pulse.route(pattern, render, crumb)` at load, renders its own
markup into `#outlet`, and delegates events on the page root it just created (so
handlers can't accumulate across re-renders).

Charts are generated from fixture values rather than copied as static SVG — that's what
lets the analytics filters, the widget configurator's live preview, and the data-quality
correlation matrices actually re-render.

## What's interactive

Everything in the handoff's route table, plus the shell:

- **Shell** — sidebar collapse (persisted), collapsed-rail tooltips with a delay,
  Asset tracking greyed out and unclickable, breadcrumb, notification + profile menus.
- **Command palette** — `Cmd/Ctrl+K` or the header search. Live filter over Views /
  Dashboards / Investigations, `↑` `↓` `Enter` `Esc`, click-to-navigate. Asset tracking
  excluded. Dashboards saved from chat show up here immediately.
- **Theme** — light/dark toggle in the profile menu, applied as `.dark` on `<html>`,
  persisted. Dark greys follow Carbon's Gray 100 theme; see **Colour and contrast** below.
- **Home** — ask bar submits into `/chat` with the message seeded as the first turn.
- **Chat** — the core loop. Empty state → typing, a suggestion card, or a follow-up chip
  appends a user bubble, shows the agent-trace line, then renders a response resolved
  from a keyword-matched fixture map (food cost / fleet / data quality / thresholds /
  permits / dashboard, with a fallback). "Save dashboard" pushes a real new entry.
  "+ Add widget" opens the configurator on that dashboard's detail page.
- **Dashboards** — category pills and title search filter the rendered cards.
- **Dashboard detail** — the configurator's Widget type → (conditional) Chart type →
  Data source drives a live preview; "Add to dashboard" appends a real tile.
- **Investigations** — severity/status pills filter; Approve and Dismiss resolve the card,
  move it to Resolved, and decrement the sidebar badge.
- **Context layer** — playbook auto-approve toggles are real state; row actions toast.
- **Data quality** — dataset select swaps stats, columns and matrix; alert badges expand;
  the Pearson / Spearman / Cramér's V control swaps genuinely different matrices.
- **Search results** — 60 fixture rows, staged filters committed on Apply, working
  pagination, Table/Heatmap/Tracking tabs. Speed threshold input is parsed and
  malformed values are rejected rather than silently ignored.
- **Heatmap** — Heat map / Dot map / Routes swap overlays; draw tools toggle; zoom.
- **Analytics** — all three selects re-derive KPIs and every chart.

## Colour and contrast

Three token groups, deliberately kept separate because they move in *different
directions* between themes:

| Group | Tokens | Behaviour in dark |
|---|---|---|
| Teal as a **fill** | `--teal-60` | stays dark (`#007d79`) so white button/pill/bubble labels keep 4.99 |
| Teal as **text** | `--link` | goes light (`#3ddbd9`) so it reads against a dark surface |
| **Data-viz ramp** | `--chart-*` (+ `--chart-*-rgb`) | takes Carbon's lighter dark ramp — teal `#08bdba`, purple `#a56eff`, red `#fa4d56` |

Charts emit `var(--chart-…)` into their SVG rather than literal hex, so **switching
theme recolours every chart live, with no re-render**. The `-rgb` variants back the
alpha blends (correlation cells, map blooms).

The correlation matrix uses its own `--matrix-*-rgb` tints rather than the chart ramp:
those cells are alpha washes over the card, so the tint has to stay mid-dark in both
themes — it lightens over white and darkens over the dark card, letting the label
colour simply follow `--text-01`.

**Measured (WCAG AA — 4.5 text, 3.0 non-text). Dark: 21/21 pass.** The audit covers
body/secondary/meta text, buttons, links, badges, nav, all four status colours, every
chart colour, and all 58 correlation cells across both fixtures at every magnitude.
Worst dark pair is the teal fill against the page background at 3.63.

## Known gaps

- **Four pre-existing contrast failures in _light_ mode**, inherited from the mockups
  and left alone deliberately, since the handoff names the mockups as the visual
  source of truth. Fixing them changes how light mode looks:

  | Pair | Measured | Needs |
  |---|---|---|
  | `--text-03` mono/meta text on card | 3.32 | 4.5 |
  | `--text-03` mono/meta text on page bg | 3.02 | 4.5 |
  | Chart amber `#f1c21b` on card | 1.68 | 3.0 |
  | Correlation cell label (white on mid-strength tint) | 2.39 | 4.5 |

  Smallest fix: `--text-03` → `#6f6f6f`, chart amber → a darker gold, and drop the
  white `.strong` label so light matches dark's single-label-colour approach.

- **No real map rendering.** Out of scope per the handoff — the heatmap and the
  Search Results heatmap/tracking tabs are styled stand-ins.
- Row-level actions the handoff marked as stubbable (entity Verify/Edit, threshold Edit,
  rename, attach/reference in chat, logout) show a toast.
