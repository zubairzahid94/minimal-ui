# limit-glow: design spec

Date: 2026-12-08

## Background

Picked from proposal round 2026-W50-2 (prototype
`sites/gallery/src/proposals/2026-W50-2/limit-glow/`). The owner's change,
verbatim: "for this text one, look up like text is overflowing out of the
field, out of the text field."

The round followed Jakub Antalik's Libraries.dev model: a component that wraps
an element the product already has and shows a real state with layered light
(Border beam, Voice glow), rather than a skeuomorphic new control. Round
2026-W50 (jog-shuttle, geared clock, gated shifter) was rejected as cheap and
not useful; the ledger records that.

Gap analysis against the ledger and the kits:

- Character counters exist (a ring in the corner, a number that turns red,
  shadcn and Origin UI examples, a ring composer on 21st.dev). All add a
  separate element the eye has to find. None makes the field's own border
  the meter, and none moves the overflowing text out of the field.
- Not on the ledger's saturated list. Animated borders and beams are
  saturated as decoration; here the border light is a measurement (its
  length is the count), not a travelling beam.
- Jakub's set has no length or limit state.

## Goals

- One job: show how much room is left in a limited text field, on the field
  itself.
- Make going over unmistakable: the text that does not fit visibly leaves the
  field, and comes back when deleted.
- Drop into an existing composer: a real textarea, every textarea prop
  forwarded, slots for a label and actions.

## Non-goals

- Blocking input at the limit (`maxLength`). It loses what the user wrote;
  validation stays on submit, in the app.
- Token counting. `max` is in code points; an app counting tokens can pass
  its own ratio later (possible v2 `count` prop).
- Rich text or contenteditable.

## Package: `limit-glow`

### Component

```tsx
<LimitGlow max={280} value={text} onChange={(e) => setText(e.target.value)} aria-label="New post" />
```

### Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` | required | Controlled |
| `max` | `number` | `280` | |
| `warnAt` | `number` | `0.7` | Light warms from here |
| `countAt` | `number` | `0.8` | Description and announcements start here |
| `theme` | `'dark' \| 'light'` | `'dark'` | |
| `radius` | `number` | `18` | Field corner radius, followed by the light |
| `spill` | `boolean` | `true` | Overflow leaves the field |
| `header` / `footer` | node or `(state) => node` | | Inside the field |
| `onLimitChange` | `(state) => void` | | On band change |
| `rows` | `number` | `3` | Minimum height |
| `className` / `style` | | | Root |
| textarea props | | | Forwarded, `ref` included |

### Interaction and visual mechanics

- The border is drawn as two SVG paths from the bottom centre to the top
  centre (left clockwise, right counter-clockwise) with `pathLength=1`; the
  dash length is the ratio, so the threads meet at the top at the limit.
- Three layers, after Border beam: a 1.5px line, a 6px-blurred bloom whose
  opacity rises with the square of the warm ratio, and a bright tip on each
  thread.
- Colour: neutral at low alpha until `warnAt`, then hue 85 to 25 (amber to
  red-orange) to the limit, red past it. The frame gets a red halo when over.
- The light eases toward the new length (exponential approach, 90ms time
  constant), so a paste carries it round the corner. It starts at the current
  length on mount, with no fill animation.
- Text is drawn by a mirror layer behind a transparent textarea (same grid
  cell, same metrics, `overflow-wrap: anywhere` on both). That lets the
  overflow be styled separately while the textarea keeps the real text.
- Spill (the owner's change): past the limit, the overflowing characters fade
  to a 16% trace in the field and continue outside, under the field's bottom
  edge, in red with a red glow bleeding down from the edge. The spill opens
  with grid rows (420ms, `cubic-bezier(0.23, 1, 0.32, 1)`) and slides out from
  under the edge; each new character drops in from 0.9em above (360ms). It
  shows up to three lines and fades the rest. Deleting under the limit slides
  it back up under the edge with its last text, then it is gone.
- Spill variants explored: (1) overflow stays legible in the field as a red
  ghost and also spills outside, (2) overflow leaves the field (16% trace)
  and spills outside, (3) overflow stays in place in red with no spill. (2)
  reads most clearly as text leaving the field, which is what the owner
  asked for; (3) is kept as `spill={false}`.

### Accessibility

- Native textarea; `aria-invalid` when over; an `aria-describedby` hint
  ("N characters left" from `countAt`, "N characters over the limit of M"
  past it), merged with the consumer's own.
- A polite status region, rendered empty first, announces band changes only.
- Light and spill are `aria-hidden`; state never relies on colour alone.
- Focus: a 2px outline at 3px offset around the field (`:focus-within`).
- Reduced motion: no easing of the light, no slide or drop; the spill
  cross-fades with opacity.

## Repo structure

```
packages/limit-glow/
  src/index.ts
  src/LimitGlow.tsx
  src/borderHalves.ts
  src/styles.ts              stylesheet injected once on mount
  src/usePrefersReducedMotion.ts
  dev/                       App, index.html, main, vite.config
  package.json  tsconfig.json  README.md  LICENSE
sites/gallery/src/components/limit-glow/
```

## Build and publish pipeline

Same as hold-to-confirm: tsup to ESM, CJS and `.d.ts`; `sideEffects: false`
(styles are injected on first mount, not at import); version `0.1.0`;
merging to `main` publishes through `.github/workflows/publish.yml`.

## Demo page

Hero, live examples (a post composer with a Post button that validates on
submit, and an "Add a sentence" button so a phone user can go over without
typing), an in-context example (a meta description field beside a search
result preview cut at 160 characters), install, usage, playground (`max`,
`theme`, `spill`, with the code sample regenerated).

## Testing

- `tsc --noEmit` for every workspace; tsup build.
- Playwright on an emulated iPhone 13 (touch) and at 1000px: going over by
  tap, the spill opening, Post validation message, keyboard delete back under
  the limit and the spill retracting, band announcements, `aria-invalid`,
  light theme, `spill={false}`, no horizontal overflow at 390px, reduced
  motion, no console errors.
