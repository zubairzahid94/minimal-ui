# hold-to-confirm demo site — visual design spec

Date: 2026-08-26

## Background

The original package spec (`2026-08-26-hold-to-confirm-design.md`) deliberately deferred the demo site's visual identity to a separate design pass, keeping only its functional skeleton fixed (hero → live examples → install → usage → live playground → credit footer), modeled on Jakub Antalik's Libraries demo-site pattern without copying its look.

This spec is that follow-up pass. The visual identity was arrived at through iterative mockups (browser-based visual companion), inspired by two of Jakub Antalik's other sites without cloning either:

- **beam.jakubantalik.com** — informed the overall composition: a narrow, centered, single-column layout; near-black background; restrained small type scale (no oversized display headings); monospace-only code blocks; generous negative space carrying the "sleek" feeling rather than typographic flourish.
- **transitions.dev** (`detail.html?t=like-button`) — informed the button treatment specifically: a full pill shape (`border-radius: 999px`), no hard border, definition from a soft layered `box-shadow` instead, ~36px height, small (13px/500) label text.

Where beam's structure was too literal a match for a single-component product (a platform switcher, a 5-variant grid, heavy pill-everywhere chrome), it was intentionally simplified: fewer sections, more breathing room, the button itself as the visual focus rather than boxed into demo cards.

## Goals

- A goal explicitly raised during this design pass: **the resulting token set (colors, radius scale, type scale, button shape, spacing rhythm) should be reusable as the baseline for future `minimal-ui` library demo sites**, not just this one. Section "Design tokens" below marks which values are hold-to-confirm-specific (the accent color) versus library-wide.
- Demonstrate installation and usage as fast as possible — no marketing copy, no unnecessary sections.
- Feel "useful and minimal": every example shown is either a bare interactive button or a realistic in-context usage (a file row with a delete action), not abstract chrome.

## Visual identity

### Color tokens (library-wide unless noted)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0a0a0a` | Page background |
| `--surface` | `#1a1a1a` | Button base surface |
| `--card` | `#121212` (rows) / `#131313` (code blocks) | Card and code-block backgrounds |
| `--text` | `rgba(255,255,255,.92)` | Primary text |
| `--text-muted` | `rgba(255,255,255,.6)` | Secondary text (hero subtitle, body copy) |
| `--text-faint` | `rgba(255,255,255,.4)` | Labels, captions, footer, nav |
| `--border-soft` | `rgba(255,255,255,.05)`–`rgba(255,255,255,.07)` | Card/button definition via `box-shadow: 0 0 0 1px var(--border-soft)`, never a literal `border` |
| **`--accent`** | **`#225763`** | **hold-to-confirm-specific.** Button fill/progress color, active-state underline, code-highlight accent. Future libraries substitute their own accent here; every other token stays as-is. |
| `--accent-lifted` | `#3f9fb0` | Same hue as `--accent`, lightened for elements that need more contrast against `--bg` at small sizes: the ring-variant stroke, code `accent` syntax color, active-toggle underline. `--accent` itself is reserved for larger fill areas where the darker value already reads clearly. |

Rationale for the two-tone accent: `#225763` (the user-specified hex) is dark enough that a 1-2px ring stroke or small inline code token against `#0a0a0a` loses definition; `#3f9fb0` is the same hue lifted for exactly those cases. The button *fill* itself (a larger area) uses the exact `#225763` requested.

### Typography (library-wide)

- Sans: `Inter, -apple-system, BlinkMacSystemFont, sans-serif`
- Monospace (code only): `"Roboto Mono", monospace`
- Scale: hero `h1` 26px/600, body/subtitle 14px/400, section labels 11px/500 uppercase with `.06em` letter-spacing, code 12.5px, footer/nav 12px. No heading exceeds 26px — restraint over display-type flourish, matching the beam reference's own modest scale (its own `h1` computed to 22px).

### Buttons (library-wide shape, per-library accent)

- Shape: full pill, `border-radius: 999px`
- No literal `border`. Definition comes from `box-shadow: 0 4px 20px rgba(0,0,0,.4), 0 0 0 1px rgba(255,255,255,.07)`
- Height: 36px for buttons shown as standalone demos/playground preview; 32px for buttons embedded in compact contexts (the in-context row example)
- Label: 13px, weight 500
- Fill/progress overlay: `border-radius: inherit` (always matches the pill), `background: var(--accent)`, ~0.92-0.95 opacity
- Ring variant: same base pill for the button itself; the progress ring stroke uses `--accent-lifted` for visibility at 2-3px stroke width

### Cards / rows (library-wide shape)

- Radius: 16px
- Definition via the same soft-shadow technique as buttons (`box-shadow: 0 0 0 1px rgba(255,255,255,.05)`), never a hard border color
- Code blocks: 12px radius, same soft-shadow border, monospace, three-token syntax palette (`comment`: `rgba(255,255,255,.32)`, `tag`: `#8fb3ff` fixed regardless of accent, `accent`: `--accent-lifted`)

### Layout rhythm (library-wide)

- Single column, `max-width: 560px`, centered
- Outer padding: 56px top, 24px sides, 64px bottom
- Major section gaps: 56-72px (hero-to-demo, demo-to-content); 44px between Install/Usage/Playground sections
- No page-wide nav sidebar, no multi-column grid of examples — everything reads top-to-bottom in one pass

## Page structure (hold-to-confirm-specific content, library-wide section order)

1. **Top bar** — text link back to `minimal-ui` (left), GitHub icon link (right). No back-pill button styling, no X/Twitter link (not applicable to this project).
2. **Hero** — title ("Hold to confirm") + one-line description. No logo/icon graphic — text-only, deliberately pared down from an early draft that included one.
3. **Live demo row** — the fill-variant button ("Hold to delete") and the ring-variant button (⏻) shown directly, side by side, with a small caption ("try holding either one"). Not boxed in demo cards.
4. **In-context example** — a realistic file-row (icon + filename + metadata + a compact hold-button) demonstrating real embedded usage, not just an isolated widget.
5. **Install** — label + single code block: `npm install hold-to-confirm`
6. **Usage** — label + code block: minimal import + JSX snippet
7. **Playground** — label, two toggle rows (`variant`: fill/ring; `duration`: 1000/1500/2000 — plain text toggles with an accent underline on the active value, not pill-button groups), a centered live preview of the button, and a code block that updates to match the current toggle state
8. **Footer** — "Made by Zubair Zahid · GitHub", separated from content by a thin `rgba(255,255,255,.07)` top border

## Non-goals

- No platform switcher (React-only, no SwiftUI/React Native ports to switch between)
- No multi-card grid of 4-5 examples — two live demos plus one in-context example is enough to show "useful," per explicit feedback during design review
- No bright/saturated "danger" color competing with the accent — an earlier draft's red destructive-action example was dropped in favor of using the one accent consistently everywhere the hold/progress signal appears

## Implementation approach

Plain CSS using CSS custom properties for the token table above (no Tailwind or other styling framework dependency — consistent with the package's own "zero required styling framework" ethos, and keeps the site simple to read/maintain). The token block itself should live in one file (e.g. `sites/hold-to-confirm/src/tokens.css`) written so a future library's demo site can copy it and swap only `--accent`.

Site remains Vite + React + TS as already fixed in the original plan's repo structure (`sites/hold-to-confirm/`), aliased to the package's `src/` during development for hot reload, matching the pattern already established for the throwaway dev harness.
