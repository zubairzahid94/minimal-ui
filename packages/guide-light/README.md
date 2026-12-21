# guide-light

A React form whose Submit button points at what is missing. Press Submit on
an incomplete form and a spark leaves the button, runs up a hairline rail
beside the fields and stops at the first field that fails: its node lights
amber, a halo rings the control, the reason appears under it and focus lands
in it. Fix it and press again, and the light goes to the next one. When
everything passes, the light runs down through every field into the button.
Built for sign-up, checkout, onboarding and long settings forms on a phone,
where the broken field is often off screen.

## Installation

```bash
npm install guide-light
```

## Usage

Wrap your form in `GuideLight`, each label and control in `GuideField`, and
use `GuideSubmit` for the button. Native constraint validation works with no
extra code:

```tsx
import { GuideLight, GuideField, GuideSubmit } from 'guide-light'

function CreateWorkspace() {
  return (
    <GuideLight
      onValidSubmit={(event) => {
        event.preventDefault()
        createWorkspace(new FormData(event.currentTarget))
      }}
    >
      <GuideField>
        <label htmlFor="name">Workspace name</label>
        <input id="name" name="name" required minLength={2} />
      </GuideField>
      <GuideField>
        <label htmlFor="email">Work email</label>
        <input id="email" name="email" type="email" required />
      </GuideField>
      <GuideField>
        <label>
          <input type="checkbox" name="terms" required /> I agree to the terms
        </label>
      </GuideField>
      <GuideSubmit>Create workspace</GuideSubmit>
    </GuideLight>
  )
}
```

With your own validation (Zod, React Hook Form in `onChange` mode, a hand
written check), pass the field's error. A string marks it invalid and is
shown under it; `null` marks it valid:

```tsx
<GuideField error={errors.card?.message ?? null}>
  <label htmlFor="card">Card number</label>
  <input id="card" {...register('card')} />
</GuideField>
```

Render your own message instead with `showMessage={false}`. The control still
gets `aria-invalid` once Submit has been pressed.

On a light surface, with a green passing light:

```tsx
<GuideLight theme="light" hue={155} onValidSubmit={save}>...</GuideLight>
```

The package entry is marked `'use client'`.

## Props

`GuideLight` renders the `<form>` (with `noValidate`, so the browser's own
bubbles never cover the light):

| Prop | Type | Default | Description |
|---|---|---|---|
| `onValidSubmit` | `(event: FormEvent<HTMLFormElement>) => void` | | Called when every field passes, with the untouched event. Without it the form submits natively |
| `onInvalidSubmit` | `(fields: InvalidField[]) => void` | | Called when fields fail, first one first. The submit is prevented |
| `theme` | `'dark' \| 'light'` | `'dark'` | Tunes colours for the surface underneath |
| `hue` | `number` | `200` | OKLCH hue of the passing light. The warning light stays amber |
| `announce` | `boolean` | `true` | Announce the count and the first failure in a polite live region |
| `className`, `style`, any `form` attribute | | | Applied to the `<form>`, along with the ref |

`GuideField` wraps a label and its control. The first `input`, `select` or
`textarea` inside is the one that is checked and focused:

| Prop | Type | Default | Description |
|---|---|---|---|
| `error` | `string \| null` | | Your validation's result. Omit it to use the control's native validity |
| `required` | `boolean` | the control's `required` | Whether the field counts toward the remaining count |
| `label` | `string` | the control's label | Name used in announcements |
| `showMessage` | `boolean` | `true` | Render the message under the field |
| `className`, `style`, any `div` attribute | | | Applied to the wrapper `<div>`, along with the ref |

`GuideSubmit` is a `<button type="submit">`:

| Prop | Type | Default | Description |
|---|---|---|---|
| `count` | `boolean` | `true` | Show the mono count of fields passing, such as `2/4`: every required field, plus any optional field that currently fails |
| `static` | `boolean` | `false` | Turn off the `0.96` press scale |
| `className`, `style`, any `button` attribute | | | Applied to the `<button>`, along with the ref |

`InvalidField`: `{ name, label, message, element }`.

The form takes a 32px gutter on its start side for the rail. Field
messages and the button's look sit in `:where()` rules, so a class you pass
overrides them.

## Accessibility

- Native form, controls and submit button; Enter in a field submits.
- After Submit, failing controls get `aria-invalid="true"` and an
  `aria-describedby` that points at the message, keeping any ids already
  there. Focus moves to the first failure, so its name and message are read.
- A polite live region announces "2 fields need attention. Work email:
  Enter an email address." Turn it off with `announce={false}` if your page
  announces errors itself.
- The state never depends on the light alone: the message, `aria-invalid`,
  focus and the count carry it too.
- Respects `prefers-reduced-motion`: no spark travels; the node, halo and
  message appear at once, scrolling is instant and focus moves immediately.
- In forced-colours mode the light hides and nodes and the halo use system
  colours.

## License

MIT
