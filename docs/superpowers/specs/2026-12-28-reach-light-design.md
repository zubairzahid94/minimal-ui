# reach-light: design spec

Date: 2026-12-28

## Background

Picked by the owner from proposal round 2026-W53 (reply: "PUSH 1 AND 3",
picking Reach light and Filter light), prototype
`sites/gallery/src/proposals/2026-W53/reach-light/`. No changes were
requested.

Every product that lists things lets people act on a selection: archive or
delete in an inbox, remove members in an admin table, trash in a file
manager or a photo library. The toolbar says "7 selected", and people still
scroll up and down before pressing Delete, because the rows that worry them
are the ones out of view: a stray tick from ten minutes ago, a shift-click
range that went further than meant. Reach light answers that on the
action. The first press of the bulk button arms it and light reaches out to
every row it will act on, nearest first; selected rows out of view show as
glints on a rail beside the list and as counts at its edges ("3 above",
"2 below") that scroll to them. The second press confirms, and the lit rows
fold away.

Gap analysis against the ledger and the field:

- **Ledger.** Not a rejected idea. It follows the 2026-W53 taste lesson:
  the light connects a control to the many items it affects and reveals the
  ones out of view. It is not a new control: it is a bulk action button and
  the app's own list. It is not "hold to confirm" (shipped): that guards one
  action against accidents in time; this shows the extent of the action in
  space. It avoids "animated borders and beams": the light marks real rows
  and nothing loops.
- **Libraries.dev.** Covers waits, voice and view transitions. Nothing
  covers selection or bulk actions.
- **Kits.** TanStack Table examples, shadcn data tables and Elastic EUI show
  a selected count in a toolbar. None shows which rows an action will reach
  across the scroll.

## Goals

- One job: before a bulk action runs, show every item it will act on,
  including the ones out of view.
- Wraps the app's own list and button; selection stays the app's state.
- Two-step press with no timer: arm, then confirm. Escape, a tap outside or
  a selection change disarms.
- Light and dark surfaces, reduced motion, forced colours, keyboard, touch
  and screen readers handled by default.
- Same package shape and pipeline as `hold-to-confirm`.

## Non-goals (v1)

- No selection model. The app owns checkboxes, shift ranges and "select
  all"; the component reads `selected`.
- No virtualised lists. Rows must be in the DOM to be measured; rows that
  are not mounted are not lit or counted.
- No undo. The app owns what happens after `onConfirm`.
- No horizontal lists.

## Package: `reach-light`

### Component

Three parts that share one context, in the shape of Radix parts:

```tsx
<ReachLight selected={selected} onConfirm={(keys) => remove(keys)} noun="message">
  <ReachScroll style={{ height: 320 }}>
    {rows.map((r) => <Row key={r.id} data-reach-key={r.id} />)}
  </ReachScroll>
  <ReachButton>Delete</ReachButton>
</ReachLight>
```

Rows join by carrying `data-reach-key`, compared as strings with the keys
in `selected`.

### Props

`ReachLight` (root `div`):

| Prop | Type | Default | Notes |
|---|---|---|---|
| `selected` | `Iterable<string \| number>` | | Keys of the selected rows. Required |
| `onConfirm` | `(keys: string[]) => void \| Promise<unknown>` | | The second press. Rows fold, then this runs. Required |
| `noun` | `string` | `'item'` | For announcements: "Delete 7 items?" |
| `nounPlural` | `string` | `noun + 's'` | |
| `verb` | `string` | `'Delete'` | For announcements and the armed label |
| `theme` | `'dark' \| 'light'` | `'dark'` | Tunes colours for the surface underneath |
| `hue` | `number` | `30` | OKLCH hue of the light (warm, for destructive actions) |
| `announce` | `boolean` | `true` | Polite live region for armed, cancelled and done |
| `onArmedChange` | `(armed: boolean) => void` | | |
| `className`, `style`, `ref`, other `div` attributes | | | On the root |

`ReachScroll` (the scroll frame): `rail` (`true`), `edges` (`true`, the
"N above" and "N below" buttons), plus `className`, `style`, `ref` on its
root. Give it a `height` or `maxHeight`.

`ReachButton` (native `button`): `children` (the idle label), `armedLabel`
(`(count) => ReactNode`, default "{verb} {count}?"), `showCount` (`true`),
plus `className`, `style`, `ref` and other `button` attributes.

### Interaction and visual mechanics

- **Arm.** First press (click, tap, Enter or Space). Every selected row
  gets a lit layer: a tinted wash, a 1px edge and a 2px bar at its leading
  edge. The layers are the component's own, positioned over the rows inside
  the scroll content, so app rows need no styles. They fade in over 240ms,
  28ms apart in order of distance from the button, capped at 260ms, so the
  light visibly reaches out from the action.
- **Out of view.** The rail is the list in miniature: a thumb for the
  viewport and a 3px glint per selected row at its place in the list. Armed,
  the glints light. The edge buttons show whenever selected rows are out of
  view and scroll the nearest one into the middle; armed, they light.
- **Confirm.** Second press. The lit layers go, the lit rows fold (height,
  padding and margin to 0, opacity out, a 12px pull toward the button) over
  360ms, 24ms apart capped at 160ms, and the button's edge catches the
  light once. Then `onConfirm(keys)` runs. If it returns a promise, the
  button is busy until it settles; any row still mounted after that unfolds,
  so a failed delete visibly gives the rows back.
- **Disarm.** Escape anywhere in the root, a pointer down outside the root,
  focus leaving the root, or any change to `selected`. Scrolling, or using
  the edge buttons to check the hidden rows, keeps it armed.
- **Measure.** On scroll (one frame at a time), on resize of the viewport
  and on any change to its children.
- **Styles** are one stylesheet injected once on first mount, selectors
  prefixed `reachl-`, so `sideEffects: false` holds.

### Accessibility

- `ReachButton` is a native `<button>`, disabled when nothing is selected.
  Its armed label says what the next press does; a description says
  "Press again to confirm, Escape to cancel."
- Polite `role="status"` region, rendered empty first: "Delete 7 messages?
  3 are above the view and 1 is below it. Press again to confirm, Escape to
  cancel.", then "Cancelled." or "Deleted 7 messages."
- Edge buttons are native buttons named "3 selected above, show".
- The light never carries meaning alone: the armed label, the counts and
  the announcement say the same thing.
- `prefers-reduced-motion: reduce`: no stagger, no fold travel; layers and
  rows cross-fade.
- `forced-colors: active`: lit layers become a system `Highlight` outline;
  the rail hides.
- Visible `:focus-visible` rings on every button.

## Repo structure

```
packages/reach-light/
  src/index.ts, src/ReachLight.tsx, src/ReachScroll.tsx,
  src/ReachButton.tsx, src/context.ts, src/usePrefersReducedMotion.ts,
  src/styles.ts
  dev/ (App, index.html, main, vite.config)
  package.json, tsconfig.json, README.md, LICENSE
sites/gallery/src/components/reach-light/
```

## Build and publish pipeline

Same as `hold-to-confirm`: tsup to ESM, CJS and `.d.ts`; `react` and
`react-dom` `>=18` as peers; no `dependencies`. The name `reach-light` is
free on npm. Starts at `0.1.0`; merging the PR to main publishes it through
`.github/workflows/publish.yml`.

## Demo page

`/reach-light` in the gallery: hero, live example (an inbox of 24 messages
with a selection that reaches out of view, shift-click ranges and a reset),
an in-context example (removing members from a team on a light settings
card), install, usage, playground (theme, hue, rail, edges; the code sample
regenerates).

## Testing

- `tsc --noEmit` and the three "Done means" commands.
- Manual in Playwright, phone and desktop: arm by tap, mouse and keyboard;
  confirm; cancel with Escape and with a tap outside; edge buttons scroll
  while armed; selection change disarms; a rejecting `onConfirm` gives the
  rows back; reduced motion; light theme; live region text; no console
  errors; no horizontal scroll at 390px.
