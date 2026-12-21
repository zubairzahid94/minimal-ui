# copy-light

A React copy button that shows exactly what it copied. When the clipboard
write succeeds, a beam reads the value from start to end: every character it
passes lights and cools, a truncated value slides under the beam so its
hidden tail goes by, the masked middle of a secret lights dot by dot, and a
block is scanned line by line. The beam ends in the button, which swaps to a
check. Built for API keys, invite links, install commands and recovery codes.

## Installation

```bash
npm install copy-light
```

## Usage

```tsx
import { CopyLight } from 'copy-light'

<CopyLight label="Invite link" value={inviteUrl} />
```

A secret, shown masked. The full value is copied; the field shows the ends
and a fixed run of dots:

```tsx
import { CopyLight, maskValue } from 'copy-light'

<CopyLight label="Secret key" value={key} display={maskValue(key, { start: 10 })} />
```

A block, scanned line by line. Any value with a newline is a block:

```tsx
<CopyLight label="Install" lineNumbers value={'npm install copy-light\nimport { CopyLight } from "copy-light"'} />
```

On a light surface, in another hue:

```tsx
<CopyLight label="Recovery code" value="4F7Q-9K2M" theme="light" hue={250} />
```

The package entry is marked `'use client'`, so a Next.js Server Component
can render `CopyLight` directly.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | | What gets copied. Required |
| `display` | `string` | `value` | What the field shows, when it differs. Runs of `•` light one by one |
| `label` | `string` | `'value'` | Names the button ("Copy secret key") and the announcements |
| `multiline` | `boolean` | `value` has a newline | Block layout, scanned line by line |
| `lineNumbers` | `boolean` | `false` | Line numbers in the block |
| `readout` | `boolean` | `true` | Mono readout: "45 chars", then "Copied 45 chars", "Copied 3 lines" or the fallback hint |
| `theme` | `'dark' \| 'light'` | `'dark'` | Tunes colours for the surface underneath |
| `hue` | `number` | `165` | OKLCH hue of the light |
| `resetAfter` | `number` | `2000` | ms the check stays before the copy icon returns |
| `announce` | `boolean` | `true` | Announce copied and failed in a polite live region |
| `onCopy` | `(value: string) => void` | | After a successful write |
| `onCopyError` | `(error: unknown) => void` | | When the clipboard refuses. The text is selected for a manual copy |
| `onStatusChange` | `(status: CopyStatus) => void` | | Every phase change: `{ phase, chars, lines, error? }` |
| `className`, `style`, `ref` | | | Applied to the root `<div>`, along with any other `div` attribute |

`maskValue(value, { start = 4, end = 4, dots = 12 })` keeps `start` and
`end` characters and puts `dots` dots between them. The run is fixed, so
the field never leaks the secret's length.

## How it copies

`navigator.clipboard.writeText` in a secure context, then a hidden textarea
and `document.execCommand('copy')`. The light runs only after a write
succeeds, so it never shows a copy that did not happen. If both paths fail,
the visible text is selected, the readout says "Copy blocked, press Ctrl+C"
(or "⌘C" on Apple platforms) and `onCopyError` fires.

## Accessibility

- A native `<button>` named "Copy {label}". Enter and Space copy; touch and
  mouse tap it. The hit area is 44px tall; press scales to `0.96`.
- A polite live region announces "Secret key copied, 45 characters" or
  "Couldn't copy secret key. The text is selected, press Ctrl+C." Turn it off
  with `announce={false}` if your page already announces copies.
- A masked display is hidden from screen readers and read as
  "{label}, hidden, ends in {last 4}".
- The result never depends on the light alone: the check icon, the readout
  and the announcement carry it too.
- Respects `prefers-reduced-motion`: no beam travel or slide, and no blur on
  the icon swap. The lit text fades in and out as a whole.
- In forced-colours mode the light layers hide and the field and button
  keep system borders.

## License

MIT
