# filter-light: design spec

Date: 2026-12-28

## Background

Picked by the owner from proposal round 2026-W53 (reply: "PUSH 1 AND 3",
picking Reach light and Filter light), prototype
`sites/gallery/src/proposals/2026-W53/filter-light/`. No changes were
requested.

Lists narrowed by toggles are everywhere: hide resolved issues, hide bots,
hide read mail, hide debug logs, hide out-of-stock products. When a filter
switches on, the rows it removes just vanish, so nobody can tell what it
took away without switching it off again to compare. Filter light answers
that on the chip. Each row a chip hides folds into a bead of light that
flies into the chip, and the chip keeps the count; switching it off sends
the beads back out to the slots they came from. A row two active chips
match is held by the one switched on first, and when that chip goes off it
hands the row to the other, so the light shows which filter holds what.

Gap analysis against the ledger and the field:

- **Ledger.** Not a rejected idea. It follows the 2026-W53 taste lesson
  (light that travels between a control and the many items it affects,
  revealing items removed) and the 2026-W52 lesson (a real job done in the
  browser, no fake backend: the list is filtered for real). It is not a
  new control: the chips are toggle buttons and the list is the app's own
  rows. It avoids the saturated patterns: no animated border, no ticker,
  no beam around an element.
- **Libraries.dev.** Covers waits, voice, view transitions and materials.
  Nothing shows where filtered content goes.
- **Kits.** 21st.dev Filter Toolbar, Chip Group and Keyframery Filter
  animate the chip itself (checks, widening, rolling counts). In all of
  them the rows simply disappear.

## Goals

- One job: filter a list by toggle chips and show what each chip hides.
- Four required props: `items`, `getKey`, `filters`, `renderItem`.
  Everything else has a shipping default.
- Controlled or uncontrolled active filters.
- Light and dark surfaces, reduced motion, forced colours, keyboard, touch
  and screen readers handled by default.
- Same package shape and pipeline as `hold-to-confirm`.

## Non-goals (v1)

- No "show only" (include) filters or text search. Each chip hides rows.
- No virtualised lists. Every visible row is a DOM node.
- No separate placement of chips and list. They render together.
- No animation for changes to `items` themselves (rows added or removed by
  the app). Those apply instantly.

## Package: `filter-light`

### Component

Named export `FilterLight`, plus the `FilterLightProps`,
`FilterLightFilter` and `FilterKey` types.

```tsx
<FilterLight
  items={issues}
  getKey={(issue) => issue.id}
  filters={[
    { id: 'resolved', label: 'Hide resolved', match: (issue) => issue.resolved },
    { id: 'bots', label: 'Hide bots', match: (issue) => issue.bot },
  ]}
  renderItem={(issue) => <IssueRow issue={issue} />}
/>
```

### Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | `T[]` | | The full list. Required |
| `getKey` | `(item: T) => string \| number` | | Stable key per item. Required |
| `filters` | `FilterLightFilter<T>[]` | | `{ id, label, match(item) }`. Each chip hides items it matches. Required |
| `renderItem` | `(item: T) => ReactNode` | | Row content, rendered inside the package's `<li>`. Required |
| `active` | `string[]` | | Controlled active filter ids, in the order they were switched on |
| `defaultActive` | `string[]` | `[]` | Uncontrolled starting value |
| `onActiveChange` | `(active: string[]) => void` | | A chip was pressed |
| `label` | `string` | `'Filters'` | Names the chip group |
| `listLabel` | `string` | `'Items'` | Names the list |
| `empty` | `ReactNode` | `'Nothing to show.'` | Shown when every row is hidden |
| `theme` | `'dark' \| 'light'` | `'dark'` | Tunes colours for the surface underneath |
| `hue` | `number` | `250` | OKLCH hue of the light |
| `announce` | `boolean` | `true` | Polite live region for each change |
| `className`, `style`, `ref`, other `div` attributes | | | On the root |

### Interaction and visual mechanics

- **Who holds a row.** A row is held by the first chip in `active` whose
  `match` returns true. Order is activation order, so the chip switched on
  first keeps a row two chips both match.
- **Hide.** For each row a chip now holds, the row folds (height to `0`,
  opacity, `scaleX(0.9)`, `4px` blur; 380ms `cubic-bezier(0.23, 1, 0.32,
  1)`, rows 45ms apart, stagger capped at 360ms) while a bead (8px hot core
  in a two-layer bloom) flies from the row's centre to the chip on a gentle
  arc (560ms `cubic-bezier(0.5, 0, 0.2, 1)`). The chip's count badge
  pulses once as each bead lands. The row unmounts when its fold finishes.
- **Show.** Rows a chip releases mount at once, open from `0` to their
  height and fade in (620ms), while a bead flies from the chip into the
  slot.
- **Hand-over.** A row that moves from one active chip to another sends a
  bead chip to chip and stays hidden.
- **Interruptions.** A new change mid-flight cancels the affected rows'
  animations and starts from where each row is: a row half folded that
  comes back opens from its current height.
- **Budget.** Beads only fly for rows on screen, at most 16 per change;
  other rows fold without one. Filtering is a few times per session, so a
  sub-second sequence is in budget, and nothing loops.
- **Chips.** Toggle buttons, 36px pills with a 44px hit area through a
  pseudo-element. Off, the badge shows how many rows the chip would hide;
  on, it is lit and shows how many it holds. The chip lights the moment it
  is pressed. Press scales to `0.96`.
- **Styles** are one stylesheet injected once on first mount, selectors
  prefixed `filterl-`, so `sideEffects: false` holds.

### Accessibility

- Chips are native `<button aria-pressed>` in a `role="group"` named by
  `label`. Tab moves between them; Enter and Space toggle.
- Each chip's name carries its state: "Hide resolved, hiding 4" or "Hide
  resolved, 4 match".
- Polite `role="status"` region, rendered empty first: "Hide resolved on,
  hid 4. 8 of 12 showing." or "Hide resolved off, 3 back, 1 still hidden.
  9 of 12 showing."
- The list is a native `<ul>` named by `listLabel`.
- The result never depends on the light alone: the pressed state, the
  count and the announcement carry it.
- `prefers-reduced-motion: reduce`: no beads, no fold travel or blur. Rows
  cross-fade out and in over 180ms and 200ms.
- `forced-colors: active`: beads hide; chips keep system borders and the
  pressed chip uses `Highlight`.
- Visible `:focus-visible` ring on every chip.

## Repo structure

```
packages/filter-light/
  src/index.ts, src/FilterLight.tsx, src/holders.ts,
  src/usePrefersReducedMotion.ts, src/styles.ts
  dev/ (App, index.html, main, vite.config)
  package.json, tsconfig.json, README.md, LICENSE
sites/gallery/src/components/filter-light/
```

## Build and publish pipeline

Same as `hold-to-confirm`: tsup to ESM, CJS and `.d.ts`; `react` and
`react-dom` `>=18` as peers; no `dependencies`. The name `filter-light` is
free on npm. Starts at `0.1.0`; merging the PR to main publishes it through
`.github/workflows/publish.yml`.

## Demo page

`/filter-light` in the gallery: hero, live example (an issue tracker with
Hide resolved, Hide bots and Hide duplicates), an in-context example (an
order list on a light admin card with Hide delivered and Hide refunded),
install, usage, playground (theme, hue, controlled reset; the code sample
regenerates).

## Testing

- `tsc --noEmit` and the three "Done means" commands.
- Manual in Playwright, phone and desktop: toggle each chip by tap and by
  keyboard, toggle two chips that share rows and turn the first off
  (hand-over), toggle twice mid-flight, light theme, reduced motion, live
  region text, no horizontal scroll at 390px, no console errors.
