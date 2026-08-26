# hold-to-confirm

A press-and-hold confirmation button for React. Built for destructive or
high-stakes actions (delete, power off, send) where a plain click is too
easy to trigger by accident.

## Installation

```bash
npm install hold-to-confirm
```

## Usage

```tsx
import { HoldButton } from 'hold-to-confirm'

function DeleteRow({ id }: { id: string }) {
  return (
    <HoldButton onConfirm={() => deleteItem(id)}>
      Hold to delete
    </HoldButton>
  )
}
```

Icon-only buttons work the same way, using the ring variant:

```tsx
<HoldButton variant="ring" onConfirm={shutDown} aria-label="Hold to power off">
  <PowerIcon />
</HoldButton>
```

Show something different once confirmed — the package doesn't have an
opinion on what "done" looks like, so it's entirely up to you:

```tsx
<HoldButton onConfirm={() => deleteItem(id)} confirmedChildren="✓ Deleted.">
  Hold to delete
</HoldButton>
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onConfirm` | `() => void` | required | Fires once, when the hold completes |
| `duration` | `number` (ms) | `1500` | Time required to hold to confirm |
| `variant` | `'fill' \| 'ring'` | `'fill'` | `fill` sweeps across the button (best for text buttons); `ring` draws a ring around it (best for icon-only buttons) |
| `confirmThreshold` | `number` (0–1) | `1` | Fraction of `duration` after which `onConfirm` fires |
| `color` | `string` | `#2563eb` | Progress color |
| `confirmedChildren` | `ReactNode` | — | Shown instead of `children` once confirmed (e.g. a checkmark + "Deleted."). Omit it and `children` just keeps showing, as before |
| `disabled` | `boolean` | `false` | |
| `onCancel` | `() => void` | — | Fires on early release/blur/pointer-cancel |
| `onProgress` | `(progress: number) => void` | — | Raw 0–1 progress, for driving your own UI |
| `className` / `style` | — | — | Applied to the root `<button>` |

After a successful confirm, the button becomes disabled and a brief scale
pulse plays, with the fill/ring settling to a fuller opacity of your `color`
— a clear "done" beat, not just the sweep quietly stopping. There's no
built-in reset — render a new instance (e.g. via `key`) if you need to allow
another hold.

## Accessibility

- Works with mouse, touch, and keyboard (`Space`/`Enter` to hold).
- `aria-busy="true"` while holding.
- If the currently-visible content (`confirmedChildren` once confirmed,
  `children` otherwise) isn't plain text and you haven't passed your own
  `aria-label`, one is generated automatically so the button is never left
  unlabeled. This text-detection only understands plain strings/numbers —
  not nested elements — so an icon-and-text `confirmedChildren` combo (like
  `<><Check /> Deleted.</>`) won't be picked up automatically; either pass it
  as a single string, or supply your own `aria-label` alongside it.
- Respects `prefers-reduced-motion`: the progress cue becomes a quick fade
  instead of a sweep animation, and the confirm-moment scale pulse is
  skipped entirely (the opacity settle still plays — it's a color change,
  not movement). The actual required hold time is unchanged either way.

## License

MIT
