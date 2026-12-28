# filter-light

A React list with filter chips that shows what each chip hides. Switch a
chip on and every row it hides folds into a bead of light that flies into
the chip, which lights up and keeps the count; switch it off and the beads
fly back out into the slots they came from. A row two chips match is held
by the chip switched on first and handed to the other when that one goes
off. Built for issue trackers, inboxes, log viewers, order tables and
product facets.

## Installation

```bash
npm install filter-light
```

## Usage

```tsx
import { FilterLight } from 'filter-light'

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

Controlled, to keep the active filters in your own state or the URL. The
array is in the order the chips were switched on:

```tsx
const [active, setActive] = useState<string[]>([])

<FilterLight items={orders} getKey={(o) => o.id} filters={filters} renderItem={renderOrder} active={active} onActiveChange={setActive} />
```

On a light surface, in another hue:

```tsx
<FilterLight theme="light" hue={150} items={items} getKey={getKey} filters={filters} renderItem={renderItem} />
```

The package entry is marked `'use client'`, so a Next.js Server Component
can render `FilterLight` directly.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `T[]` | | The full list. Required |
| `getKey` | `(item: T) => string \| number` | | Stable key per item. Required |
| `filters` | `FilterLightFilter<T>[]` | | `{ id, label, match(item) }`. Each chip hides the items it matches. Required |
| `renderItem` | `(item: T) => ReactNode` | | Row content, rendered inside the package's `<li>`. Required |
| `active` | `string[]` | | Controlled active filter ids, in the order they were switched on |
| `defaultActive` | `string[]` | `[]` | Uncontrolled starting value |
| `onActiveChange` | `(active: string[]) => void` | | A chip was pressed |
| `label` | `string` | `'Filters'` | Names the chip group |
| `listLabel` | `string` | `'Items'` | Names the list |
| `empty` | `ReactNode` | `'Nothing to show.'` | Shown when every row is hidden |
| `theme` | `'dark' \| 'light'` | `'dark'` | Tunes colours for the surface underneath |
| `hue` | `number` | `250` | OKLCH hue of the light |
| `announce` | `boolean` | `true` | Announce each change in a polite live region |
| `className`, `style`, `ref` | | | Applied to the root `<div>`, along with any other `div` attribute |

## How it moves

- A row folds (height, opacity and a `4px` blur over 380ms) while its bead
  flies to the chip on a gentle arc; the chip's count pulses as each bead
  lands. Rows coming back open over 620ms as their beads fly out.
- A change mid-flight turns each row round from where it is.
- Beads fly only for rows on screen, at most 16 per change. Changes to
  `items` themselves apply instantly.

## Accessibility

- Chips are native `<button aria-pressed>` in a group named by `label`.
  Tab moves between them; Enter and Space toggle. The hit area is 44px
  tall; press scales to `0.96`.
- Each chip's name carries its count: "Hide resolved, hiding 4" or "Hide
  resolved, 4 match".
- A polite live region announces "Hide resolved on, hid 4. 8 of 12
  showing." Turn it off with `announce={false}` if your page already
  announces results.
- The result never depends on the light alone: the pressed state, the
  count and the announcement carry it too.
- Respects `prefers-reduced-motion`: no beads, no fold or blur. Rows fade
  out and in.
- In forced-colours mode the beads hide and the chips keep system borders,
  with `Highlight` on the pressed ones.

## License

MIT
