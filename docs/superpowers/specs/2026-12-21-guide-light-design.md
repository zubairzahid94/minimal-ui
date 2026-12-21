# guide-light: design spec

Date: 2026-12-21

## Background

Picked by the owner from proposal round 2026-W52 (reply: "1 and 3", picking
Guide light and Copy light), prototype
`sites/gallery/src/proposals/2026-W52/guide-light/`. No changes were
requested.

Every product has forms, and every form has the same failure: a person
presses Submit and nothing happens, or the page jumps, or a field somewhere
off screen turns red. Libraries move focus to the first error with no visual
link, so the person has to work out where they were sent and why. Guide
light draws that link. Submit on an incomplete form sends a spark from the
button up a hairline rail beside the fields to the first field that fails;
its node lights amber, a halo rings the control, the reason appears under
it and focus lands in it. When everything passes, the light runs down
through every node into the button.

Gap analysis against the ledger and the field:

- **Ledger.** Not a rejected idea. It follows the 2026-W52 taste lesson: a
  real job done end to end in the browser (real client validation, real
  focus), with light that answers a question the person has ("why did
  Submit do nothing"). It is not a new control: it wraps the app's own form,
  inputs and button. It avoids "animated borders and beams": the light
  travels once, on demand, and its path is the answer.
- **Libraries.dev.** Mood recognition brings forward what unlocks a blocked
  step using a model; nothing draws the path from the button you pressed to
  the field that stopped it.
- **Kits and libraries.** `formik-error-focus`, `scroll-to-error` and
  react-form-ux scroll and focus with no visual link. Kits shake or tint the
  invalid field. A 2026-W52 search found no kit component that routes light
  from Submit to the failing field.

## Goals

- One job: when Submit fails, show where and why, and take the person there.
- Works with the app's own fields and validation: native constraint
  validation by default, or an `error` prop from any validation library.
- Good defaults with no props beyond the fields: rail, count, messages,
  announcements, focus and scroll all on.
- Light and dark surfaces, reduced motion, forced colours, keyboard, touch
  and screen readers handled by default.
- Same package shape and pipeline as `hold-to-confirm`.

## Non-goals (v1)

- No validation engine. The package reads validity; the app or the browser
  decides it.
- No styling of the app's inputs. The halo is drawn over the control, so the
  app's own input styles stay untouched.
- No async validation inside the submit. An `error` prop that updates later
  re-counts the form; pressing Submit again guides to it.
- No multi-column layouts. The rail runs down one column of fields.

## Package: `guide-light`

### Component

Three named exports, plus their prop types and `InvalidField`:

```tsx
import { GuideLight, GuideField, GuideSubmit } from 'guide-light'

<GuideLight onValidSubmit={(e) => { e.preventDefault(); save() }}>
  <GuideField>
    <label htmlFor="email">Work email</label>
    <input id="email" name="email" type="email" required />
  </GuideField>
  <GuideSubmit>Create workspace</GuideSubmit>
</GuideLight>
```

### Props

`GuideLight` (renders the `<form>`, with `noValidate`):

| Prop | Type | Default | Notes |
|---|---|---|---|
| `onValidSubmit` | `(event) => void` | | Every field passes. The event is untouched; without a handler the form submits natively |
| `onInvalidSubmit` | `(fields: InvalidField[]) => void` | | Fields fail, first first. The submit is prevented |
| `theme` | `'dark' \| 'light'` | `'dark'` | Tunes colours for the surface underneath |
| `hue` | `number` | `200` | OKLCH hue of the passing light. The warning light stays amber |
| `announce` | `boolean` | `true` | Polite live region with the count and the first failure |
| any `form` attribute, `className`, `style`, ref | | | Forwarded to the `<form>` |

`GuideField` (a `<div>` around a label and its control):

| Prop | Type | Default | Notes |
|---|---|---|---|
| `error` | `string \| null` | | From your validation: a string is invalid and shown, `null` is valid. Omit to use native validity |
| `required` | `boolean` | control's `required` | Whether it counts toward the remaining count |
| `label` | `string` | control's label | Name used in announcements |
| `showMessage` | `boolean` | `true` | Render the message under the field |

`GuideSubmit` (a `<button type="submit">`): `count` (`true`) shows the mono
`passing/total` chip (required fields, plus any optional field that currently
fails, so it never reads complete while Submit would stop); `static`
(`false`) turns off the press scale; every `button` attribute and the ref are
forwarded.

### Interaction and visual mechanics

- **Rail and nodes.** The form gets a 32px gutter on its start side. A 1px
  rail runs from the first field's node to the button's node. Each field's
  node sits at its control's vertical centre: 7px, optional fields 5px and
  hollow, the button 9px. After the first Submit, failing nodes are dim
  amber and passing required nodes take the passing light.
- **Guiding.** On an invalid Submit the target is the first failing field
  in DOM order. If it is off screen it scrolls to the centre. A spark leaves
  the button node and travels the rail on an ease-in-out
  (`cubic-bezier(0.65, 0, 0.35, 1)`), for `260ms + 0.9ms per px`, clamped to
  320 to 760ms, with a trail brightest at its head. Both ends are read from
  the DOM every frame, so messages opening, the page scrolling or the
  button moving never leave the light behind (the prototype read them once,
  before the messages opened). On arrival the spark blooms out (200ms), the
  node lights amber at scale 1.3, a halo rings the control in its own radius
  (a checkbox's halo rings its label) and focus moves into the control.
- **Fixing.** Validity is re-read on every `input` and `change` in the form.
  A fixed field's halo goes, its node takes the passing light, and the
  button's count and bottom-edge fill (400ms) move up. Submit again and the
  light goes to the next failure.
- **Success.** Every field passes: the light runs from the first node down
  through each node, lighting each as it passes, into the button, which
  latches with a ring glow for 1.8s. `onValidSubmit` is called at once, not
  after the light.
- **Interruptions.** A new Submit mid-flight cancels the flight and starts
  from the current state.
- **Frequency.** A failed Submit is occasional, and the light runs once per
  press; nothing moves while idle.
- **Styles** are one stylesheet injected once on first mount, selectors
  prefixed `guidelight-`. The message and button looks sit in `:where()` so
  an app class overrides them without specificity fights.

### Accessibility

- A native `<form noValidate>`, native controls and a native submit button;
  Enter in a field submits as usual.
- Failing controls get `aria-invalid="true"` and `aria-describedby` pointing
  at the message (existing describedby ids are kept). Focus moves to the
  first failure, so its name and message are read.
- A polite `role="status"` region, rendered empty first: "2 fields need
  attention. Work email: Enter an email like you@company.com."
- State never relies on the light alone: the message text, `aria-invalid`,
  focus and the count carry it.
- `prefers-reduced-motion: reduce`: no spark or trail; the node, halo and
  message appear at once, scroll is instant and focus moves immediately.
- `forced-colors: active`: the light layers hide; nodes draw in
  `CanvasText`, failures in `Mark`, passes in `Highlight`, the halo as a
  `Mark` outline.
- The decorative layer is `aria-hidden` and takes no pointer events.

## Repo structure

```
packages/guide-light/
  src/index.ts, src/GuideLight.tsx, src/GuideField.tsx, src/GuideSubmit.tsx,
  src/context.ts, src/usePrefersReducedMotion.ts, src/styles.ts
  dev/ (App, index.html, main, vite.config)
  package.json, tsconfig.json, README.md, LICENSE
sites/gallery/src/components/guide-light/
```

## Build and publish pipeline

Same as `hold-to-confirm`: tsup to ESM, CJS and `.d.ts`; `react` and
`react-dom` `>=18` as peers; no `dependencies`. The name `guide-light` is
free on npm. Starts at `0.1.0`; merging the PR to main publishes it through
`.github/workflows/publish.yml`.

## Demo page

`/guide-light` in the gallery: hero, live example (the "Create a workspace"
onboarding form with native validation and a reset), an in-context example
(a light checkout form whose card field uses an app `error` prop), install,
usage, playground (theme, hue, count on or off; the code sample
regenerates).

## Testing

- `tsc --noEmit` and the three "Done means" commands.
- Manual in Playwright, phone and desktop: empty Submit, fix and resubmit,
  all valid, off-screen target, keyboard only (Tab, Enter), checkbox target,
  light theme, reduced motion, live region text, `aria-invalid` and
  `aria-describedby`, no console errors.
