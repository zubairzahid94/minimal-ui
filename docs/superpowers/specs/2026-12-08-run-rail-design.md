# run-rail: design spec

Date: 2026-12-08

## Background

Picked by the owner from proposal round 2026-W50-2 ("this is the right taste
now"), prototype `sites/gallery/src/proposals/2026-W50-2/run-rail/`. The
round followed the owner's direction to compete with Jakub Antalik's
Libraries.dev on its own terms: a component that wraps something a product
already renders and shows a real state with layered light, at the exact
values of the `emil-design-eng` and `better-ui` skills.

Gap analysis against the ledger and the field:

- **Ledger.** Not a rejected idea. The 2026-W49 and 2026-W50 rejects were
  skeuomorphic instruments (tape measure, gauge, chart recorder, jog dial,
  clock, gear lever) that the owner called cheap and not useful. This is a
  plain product surface with the craft in the light, not in a metaphor
  object. It avoids the saturated "animated borders and beams" pattern: the
  light is a progress fill along a rail, not a decorative border loop.
- **Libraries.dev.** Thinking orbs covers one waiting state and Border beam
  covers "this element is busy". Neither shows a run with several steps,
  where each step has its own state and timing.
- **Kits.** Vercel AI Elements ships a Chain of Thought component: a plain
  collapsible list with status icons. Neon's registry adds a text shimmer to
  the active label. No kit draws progress as light moving between steps.

## Goals

- One job: show where a multi-step run is, at a glance and in detail.
- Driven entirely by the app's real step state. The package never invents
  progress or timing.
- Light and dark surfaces, reduced motion, forced colours and screen readers
  all handled by default.
- Same package shape and pipeline as `hold-to-confirm`.

## Non-goals (v1)

- No collapsing or expanding of the list, no nested sub-steps.
- No built-in run engine, retry button or cancel button. The app owns the
  run; the rail only shows it.
- No horizontal orientation.
- No CSS framework or animation library dependency.

## Package: `run-rail`

### Component

Named export `RunRail`, plus `useRunTimer` and `formatElapsed` for the time
column.

```tsx
<RunRail
  steps={[
    { id: 'read', label: 'Read the brief', status: 'done', time: '1.3s' },
    { id: 'search', label: 'Search the web', status: 'running', detail: '7 of 12 sources' },
    { id: 'draft', label: 'Draft the summary', status: 'queued' },
  ]}
/>
```

### Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `steps` | `RunStep[]` | required | The run, in order |
| `theme` | `'dark' \| 'light'` | `'dark'` | Tunes colours for the surface underneath |
| `hues` | `[number, number]` | `[285, 165]` | OKLCH hue of the light at the first and last step (violet to green) |
| `label` | `string` | `'Run progress'` | Accessible name of the list |
| `announce` | `boolean` | `true` | Polite live region for step changes |
| `className` / `style` / any `div` attribute | | | Forwarded to the root |

`RunStep`: `id`, `label` (`ReactNode`), `status` (`'queued' | 'running' |
'done' | 'failed' | 'skipped'`), optional `detail`, `time` and
`announceLabel` (plain text for announcements when `label` is not a string).

### Interaction and visual mechanics

- **The rail.** A 2px groove runs from the first lamp's centre to the last.
  The light inside it is one layer scaled on Y from the top (compositor only)
  to the centre of the running or failed lamp, or the last done one. It
  travels 700ms on `cubic-bezier(0.23, 1, 0.32, 1)`, so a step finishing
  reads as light pouring into the next lamp. A radial head glow rides the
  same transform. Lamp centres are measured with a `ResizeObserver`, so the
  light lands exactly in each lamp however labels wrap.
- **Colour.** One hue per step, interpolated between `hues`. The fill is the
  same spectrum, so each lamp lights in the colour of the light that reached
  it. A failure desaturates the fill and turns the lamp and detail red.
- **Lamps.** Queued: an 8px hollow dot. Running: lit core with a breathing
  halo (1.6s) and a conic hairline turning around it (1.1s linear). Done: the
  core grows to 18px and a check draws in (300ms, 120ms delay). Failed: red
  core, an X, one 600ms flash. Skipped: a faint hollow dot and a struck
  label.
- **Text.** The running label carries one slow light sweep (2.2s). The
  detail line opens under the running or failed step by animating
  `grid-template-rows` from `0fr` to `1fr` (300ms).
- **Frequency.** Runs are occasional and long, so the loops are allowed; they
  sit on a single step at a time and stop the moment it ends.
- **Styles** ship as a `<style>` element rendered by the component, all
  selectors prefixed `runrail-`: no CSS import, works on the server, no side
  effects at import.

### Accessibility

- An `<ol>` with an accessible name; the running step has
  `aria-current="step"`; every step carries its status as visually hidden
  text.
- A polite `role="status"` region, rendered empty first, announces a step
  starting ("Step 2 of 5: Search the web"), a failure and the end of the run.
- Status never relies on colour alone: icon (check, X), lamp size, label
  weight and the hidden text carry it too.
- `prefers-reduced-motion: reduce`: no spin, breathing, sweep or flash; the
  light jumps instead of travelling; a static ring marks the running lamp.
- `forced-colors: active`: the light layers hide and lamps use system
  colours.

## Repo structure

```
packages/run-rail/
  src/index.ts, src/RunRail.tsx, src/styles.ts, src/useRunTimer.ts
  dev/ (App, index.html, main, vite.config)
  package.json, tsconfig.json, README.md, LICENSE
sites/gallery/src/components/run-rail/
```

## Build and publish pipeline

Same as `hold-to-confirm`: tsup to ESM, CJS and `.d.ts`; `react` and
`react-dom` `>=18` as peers; no `dependencies`. Starts at `0.1.0`; merging the
PR to main publishes it through `.github/workflows/publish.yml`.

## Demo page

`/run-rail` in the gallery: hero, live example (an agent run you can start,
reset and make fail), an in-context example (a deploy pipeline on a light
card), install, usage, playground (theme, hue preset, failing step; the code
sample regenerates).

## Testing

- `tsc --noEmit` and the three "Done means" commands.
- Manual in Playwright, phone and desktop: a full run, a failing run, reset
  mid-run, light theme, reduced motion, keyboard walk through the page
  controls, live region text, no console errors.
