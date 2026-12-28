# reach-light

A React bulk action that shows everything it will act on before it does.
The first press of Delete (or Archive, or Remove) arms it, and light
reaches out from the button to every selected row, nearest first. Selected
rows scrolled out of view light up as glints on a rail beside the list and
as counts at its edges ("3 selected above") that scroll to them. The second
press confirms: the lit rows fold away and your `onConfirm` runs. Built for
inboxes, file managers, photo libraries and admin tables.

## Installation

```bash
npm install reach-light
```

## Usage

Wrap the list and its action. Mark each row with `data-reach-key`; the
selection stays yours.

```tsx
import { ReachLight, ReachScroll, ReachButton } from 'reach-light'

<ReachLight selected={selectedIds} onConfirm={(keys) => deleteMessages(keys)} noun="message">
  <ReachScroll style={{ height: 360 }}>
    {messages.map((m) => (
      <MessageRow key={m.id} data-reach-key={m.id} message={m} />
    ))}
  </ReachScroll>
  <ReachButton>Delete</ReachButton>
</ReachLight>
```

A different action, on a light surface, in another hue:

```tsx
<ReachLight selected={ids} onConfirm={archive} verb="Archive" noun="thread" theme="light" hue={250}>
  ...
  <ReachButton>Archive</ReachButton>
</ReachLight>
```

`onConfirm` may return a promise. The button is busy until it settles, and
any row still on the page afterwards (a failed or partial delete) unfolds,
so the list gives back what was not removed.

The package entry is marked `'use client'`, so a Next.js Server Component
can render it directly.

## Props

### `ReachLight`

| Prop | Type | Default | Description |
|---|---|---|---|
| `selected` | `Iterable<string \| number>` | | Keys of the selected rows. Required |
| `onConfirm` | `(keys: string[]) => void \| Promise<unknown>` | | The second press. The lit rows fold, then this runs. Required |
| `noun` | `string` | `'item'` | For announcements: "Delete 7 items?" |
| `nounPlural` | `string` | `noun` + "s" | |
| `verb` | `string` | `'Delete'` | For announcements and the armed label |
| `theme` | `'dark' \| 'light'` | `'dark'` | Tunes colours for the surface underneath |
| `hue` | `number` | `30` | OKLCH hue of the light |
| `announce` | `boolean` | `true` | Announce armed, cancelled and done in a polite live region |
| `onArmedChange` | `(armed: boolean) => void` | | Every arm and disarm |
| `className`, `style`, `ref` | | | Applied to the root `<div>`, along with any other `div` attribute |

### `ReachScroll`

| Prop | Type | Default | Description |
|---|---|---|---|
| `rail` | `boolean` | `true` | The list in miniature beside the scroll, a glint per selected row |
| `edges` | `boolean` | `true` | "N selected above" and "N selected below" buttons that scroll to them |
| `className`, `style`, `ref` | | | Applied to the frame. Give it a `height` or `maxHeight` |

### `ReachButton`

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` | `verb` | The idle label |
| `armedLabel` | `(count: number) => ReactNode` | "{verb} {count}?" | The armed label |
| `showCount` | `boolean` | `true` | The selected count beside the idle label |
| `className`, `style`, `ref` | | | Applied to the `<button>`, along with any other `button` attribute |

## How it arms

The first press arms; the second confirms. There is no timer. It disarms
on Escape, on a pointer down outside `ReachLight`, when focus leaves it, or
when `selected` changes, so the preview never goes stale. Scrolling the
list or using the edge buttons to check the hidden rows keeps it armed.

Rows are found inside `ReachScroll` by `data-reach-key` and measured on
scroll, on resize and when the list changes. Rows that are not in the DOM
(a virtualised list) are not lit or counted.

## Accessibility

- `ReachButton` is a native `<button>`, disabled when nothing is selected.
  Enter and Space arm and confirm; touch and mouse tap it. Press scales to
  `0.96`.
- A polite live region says "Delete 7 messages? 3 are above the view.
  Press again to confirm, Escape to cancel.", then "Cancelled." or
  "Deleted 7 messages." Turn it off with `announce={false}`.
- The edge buttons are native buttons ("3 selected above, show") with a
  44px tall hit area.
- The light never carries meaning alone: the armed label, the counts and
  the announcement say the same thing.
- Respects `prefers-reduced-motion`: no stagger and no fold travel; the
  light and the rows cross-fade.
- In forced-colours mode the lit rows get a system `Highlight` outline and
  the rail hides.

## License

MIT
