# limit-glow

A text field for React whose own border is the length meter. Two threads of
light climb the border from the bottom centre as you type and meet at the top
at the limit. They stay faint for most of the message, warm through amber to
orange as the room runs out, and turn red past the limit, where the text that
does not fit spills out of the field under its bottom edge. Delete back under
the limit and the spilled text slides back in.

Built for inputs with a hard limit: a post or reply composer, an AI prompt
against a context window, an SMS or push notification editor, a bio or meta
description field.

## Installation

```bash
npm install limit-glow
```

## Usage

```tsx
import { useState } from 'react'
import { LimitGlow } from 'limit-glow'

function Composer() {
  const [text, setText] = useState('')
  return (
    <LimitGlow
      max={280}
      value={text}
      onChange={(e) => setText(e.target.value)}
      aria-label="New post"
    />
  )
}
```

The field is a real `<textarea>`: every textarea prop (`placeholder`, `name`,
`onKeyDown`, `autoFocus`, a `ref`) passes straight through. Put a label and
actions inside the field with `header` and `footer`; both take a node or a
function of the field's state:

```tsx
<LimitGlow
  max={280}
  value={text}
  onChange={(e) => setText(e.target.value)}
  id="post"
  header={<label htmlFor="post">New post</label>}
  footer={({ remaining, over }) => (
    <div className="actions">
      {remaining <= 40 && <span>{remaining}</span>}
      <button onClick={() => (over ? showError() : post(text))}>Post</button>
    </div>
  )}
/>
```

Limits are counted by Unicode code point. A single emoji counts as one
character; a flag, a skin-tone emoji or a joined emoji such as a family
counts as several, as it does in most server-side length checks.

Styles ship inside the package and are added to the document head on the
client, before the first paint of the first LimitGlow. Server-rendered HTML
carries no LimitGlow CSS until the component mounts.

LimitGlow never blocks typing past the limit (that loses what the user
wrote); validate on submit with `over` or `remaining`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | required | The text. The field is controlled: pair it with `onChange` |
| `max` | `number` | `280` | The limit. The light meets itself at the top of the border here |
| `warnAt` | `number` (0 to 1) | `0.7` | Where the light starts to warm from neutral to amber |
| `countAt` | `number` (0 to 1) | `0.8` | From here, "N characters left" is described to assistive tech and announced |
| `theme` | `'dark' \| 'light'` | `'dark'` | Tunes the surface, text and light for a dark or light page |
| `radius` | `number` (px) | `18` | Corner radius of the field; the light follows it |
| `spill` | `boolean` | `true` | Let the text past the limit spill out of the field. With `false` it stays in place, in red |
| `header` | `ReactNode \| (state) => ReactNode` | | Inside the field, above the text |
| `footer` | `ReactNode \| (state) => ReactNode` | | Inside the field, below the text |
| `onLimitChange` | `(state) => void` | | Fires when the band changes: `ok`, `low`, `zero`, `over` |
| `rows` | `number` | `3` | Minimum height in lines; the field grows with the text |
| `className` / `style` | | | Applied to the root element. Set `fontSize` and `lineHeight` here |
| any textarea prop | | | Forwarded to the `<textarea>`, including `ref` |

`state` is `{ count, max, remaining, ratio, over, band }`.

The look is themeable through custom properties on the root:
`--lgw-surface`, `--lgw-edge`, `--lgw-text`, `--lgw-placeholder`,
`--lgw-caret`, `--lgw-red`, `--lgw-red-text`.

## Accessibility

- A native `<textarea>`: keyboard, touch, selection, paste and undo work as
  they always do. Give it a name with `aria-label` or a `<label>` (in
  `header` or outside).
- Past the limit the textarea gets `aria-invalid="true"`, and its
  description reads "N characters over the limit of 280". From `countAt` it
  reads "N characters left". Your own `aria-describedby` is kept.
- A polite live region announces only when the band changes (low, at the
  limit, over), never on every keystroke.
- The light and the spilled copy are `aria-hidden`; colour is never the only
  cue, since the description and the spilled text carry the same state.
- Respects `prefers-reduced-motion`: the light jumps to the new length
  instead of easing, and the spill appears with an opacity fade instead of
  sliding out from under the edge.

## License

MIT
