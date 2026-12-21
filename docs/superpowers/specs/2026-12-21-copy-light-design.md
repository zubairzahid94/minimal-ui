# copy-light: design spec

Date: 2026-12-21

## Background

Picked by the owner from proposal round 2026-W52 (reply: "1 and 3", picking
Guide light and Copy light), prototype
`sites/gallery/src/proposals/2026-W52/copy-light/`. No changes were
requested.

Products hand people values to paste somewhere else all day: API keys,
webhook secrets, invite links, install commands, recovery codes. The copy
button answers with a check icon, and people still paste into a scratch
field to see whether the whole thing went, because the value they see is
often not the value they copied: the link is truncated, the key is masked,
the snippet scrolls. Copy light answers that on the control. When the write
succeeds, a beam reads the value from start to end, every character it
passes lights and cools, a truncated value slides under the beam so the
hidden tail goes by, masked dots light as the beam crosses them, a block is
scanned line by line, and the beam ends in the button.

Gap analysis against the ledger and the field:

- **Ledger.** Not a rejected idea. It follows the 2026-W52 taste lesson:
  it does a real job end to end in the browser (a real clipboard write)
  and the light answers a question people otherwise check by hand ("did it
  copy all of it"). It is not a new control: it is a value with a native
  copy button. It avoids "animated borders and beams": the beam runs once,
  only on a successful copy, and its extent is the copied text.
- **Libraries.dev.** Covers waits, voice and view transitions. Nothing
  covers the clipboard.
- **Kits.** Motion's copy button, shadcn.io and many 21st.dev copy buttons
  morph the icon into a check. None shows what went to the clipboard.

## Goals

- One job: copy a value and show exactly what was copied.
- One required prop: `value`. Everything else has a shipping default.
- Single-line and multi-line values; masked display for secrets.
- Light and dark surfaces, reduced motion, forced colours, keyboard, touch
  and screen readers handled by default.
- Same package shape and pipeline as `hold-to-confirm`.

## Non-goals (v1)

- No syntax highlighting. The block shows plain text.
- No reveal toggle for masked values. The app owns showing a secret.
- No copying a partial selection. The button copies `value`.
- No external trigger (keyboard shortcut, imperative `copy()`).

## Package: `copy-light`

### Component

Named exports `CopyLight` and `maskValue`, plus the `CopyLightProps`,
`CopyStatus` and `MaskOptions` types.

```tsx
<CopyLight label="Secret key" value={key} display={maskValue(key)} />
<CopyLight label="Install" value={'npm install copy-light\nimport { CopyLight } from "copy-light"'} />
```

### Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` | | What gets copied. Required |
| `display` | `string` | `value` | What the field shows. Runs of `•` light one by one |
| `label` | `string` | `'value'` | Names the button ("Copy secret key") and the announcements |
| `multiline` | `boolean` | `value` contains a newline | Block layout, scanned line by line |
| `lineNumbers` | `boolean` | `false` | Line numbers in the block |
| `readout` | `boolean` | `true` | Mono readout: "Copied 45 chars", "Copied 3 lines", or the fallback hint |
| `theme` | `'dark' \| 'light'` | `'dark'` | Tunes colours for the surface underneath |
| `hue` | `number` | `165` | OKLCH hue of the light |
| `resetAfter` | `number` | `2000` | ms the check stays before the copy icon returns |
| `announce` | `boolean` | `true` | Polite live region for copied and failed |
| `onCopy` | `(value: string) => void` | | After a successful write |
| `onCopyError` | `(error: unknown) => void` | | When both clipboard paths fail |
| `onStatusChange` | `(status: CopyStatus) => void` | | `{ phase: 'idle' \| 'copied' \| 'failed', chars, lines }` |
| `className`, `style`, `ref`, other `div` attributes | | | On the root |

`maskValue(value, { start = 4, end = 4, dots = 12 })` keeps the ends and
puts a fixed run of dots in the middle, so the field length leaks nothing.

### Interaction and visual mechanics

- **Real write.** `navigator.clipboard.writeText` in a secure context;
  otherwise a hidden textarea and `document.execCommand('copy')`. If both
  fail, the field's text is selected and the readout says "Press Ctrl+C"
  (or "Press ⌘C" on Apple platforms). The light only runs after a write
  succeeds, so it never claims a copy that did not happen.
- **Sweep.** A 24px beam travels the value box (single line, 380ms) or a
  12px beam travels down the lines (block, 360ms plus 24ms per line, capped
  at 640ms), on a sine in-out. One frame clock drives the beam, the lit edge and the slide together. Behind it a duplicate
  text layer in the light colour with a two-step glow is revealed by
  `clip-path: inset()`, then fades out over 900ms (the afterglow). Copy is
  frequent, so the sweep stays under 650ms and nothing loops.
- **Hidden tail.** When a single-line value overflows its box, the text
  slides left under the beam by the overflow, holds, and slides back
  (`cubic-bezier(0.65, 0, 0.35, 1)`), so the whole value passes in view.
- **Masked middle.** Dots are their own spans in the lit layer, so they
  light as the beam crosses them.
- **Catch.** As the beam reaches the button, the button's edge catches the
  light once (800ms), and its icon cross-fades copy to check: scale `0.25`
  to `1`, opacity, `4px` blur, 300ms `cubic-bezier(0.2, 0, 0, 1)`. Press
  scales to `0.96`.
- **Layout.** Single line: value box and a 44 x 36 button inside a 4px
  inset field (field radius 12 = button 8 + 4). Block: the lines, then a
  bottom bar with the readout on the left and the button on the right, so
  the scan ends where the button is and no line runs under it.
- **Interruptions.** Copying again mid-sweep cancels the running
  animations and starts over.
- **Styles** are one stylesheet injected once on first mount, selectors
  prefixed `copyl-`, so `sideEffects: false` holds.

### Accessibility

- A native `<button>` named "Copy {label}". Enter and Space copy; touch and
  mouse tap it. A 44px tall hit area.
- Polite `role="status"` region, rendered empty first: "Secret key
  copied, 45 characters" or "Couldn't copy secret key. The text is
  selected, press Ctrl+C."
- A masked display is hidden from screen readers and replaced by
  "{label}, hidden, ends in {last 4}".
- The result never depends on the light alone: the check icon, the readout
  and the announcement carry it.
- `prefers-reduced-motion: reduce`: no beam travel, no slide, no blur on
  the icon. The lit layer fades in and out as a whole.
- `forced-colors: active`: the lit layer, beam and catch hide; the field
  and button keep system borders.
- Visible `:focus-visible` ring on the button.

## Repo structure

```
packages/copy-light/
  src/index.ts, src/CopyLight.tsx, src/clipboard.ts, src/maskValue.ts,
  src/usePrefersReducedMotion.ts, src/styles.ts
  dev/ (App, index.html, main, vite.config)
  package.json, tsconfig.json, README.md, LICENSE
sites/gallery/src/components/copy-light/
```

## Build and publish pipeline

Same as `hold-to-confirm`: tsup to ESM, CJS and `.d.ts`; `react` and
`react-dom` `>=18` as peers; no `dependencies`. The name `copy-light` is
free on npm. Starts at `0.1.0`; merging the PR to main publishes it through
`.github/workflows/publish.yml`.

## Demo page

`/copy-light` in the gallery: hero, live example (a developer API card
with a masked secret key, a truncated invite link and an install block), an
in-context example (two-factor recovery codes on a light card), install,
usage, playground (theme, kind, mask, hue; the code sample regenerates).

## Testing

- `tsc --noEmit` and the three "Done means" commands.
- Manual in Playwright, phone and desktop: copy each kind and read the
  clipboard back, copy twice mid-sweep, keyboard Enter and Space, light
  theme, reduced motion, clipboard denied (fallback and selection), live
  region text, no console errors.
