# Inspirations

Read this before proposing or building anything. Each entry says what to take
from the reference, because a link alone teaches nothing. Together they set the
bar: **useful in a real product, unique, and motion-native.**

## Jakub Antalik's Libraries

github.com/Jakubantalik/Libraries

**Take the shape.** This repo is modeled on it.

- One component per package, one job per component. If the pitch needs "and",
  it is two packages or a worse one.
- Real `npm install`-able packages with a proper build (tsup, ESM + CJS +
  types), not copy-paste source dumped into a kit.
- Each package ships with a tiny teaching demo: hero, live examples, install,
  usage, playground. The demo exists to get someone from "what is this" to
  "it is in my app" as fast as possible, with no marketing copy.
- The component is the product. The site is a manual, not a landing page.

## Jakub Antalik's Libraries.dev

libraries.dev, source at github.com/Jakubantalik/Libraries.dev. Read
`skills/libraries-dev/SKILL.md` and its `references/` there: one file per
library with its placement rules, props and recipes.

**This is the competition. Take the craft, the shape and the placement rules,
then win on needs it does not cover.**

- Effects for real product states, not new controls: a beam on the input
  while a model streams, orbs while an agent thinks, a wave that carries
  Confirm into its receipt, a glow that rises with a voice. Each one wraps an
  element the app already has and takes its state from the app (`active`
  from the real loading flag).
- Placement rules are part of the product: under 2 seconds of waiting gets
  nothing, 2 seconds gets orbs, over 3 seconds also gets a beam; never two
  effects on one element or on neighbours.
- Light built in layers. Border beam is a masked conic stroke, an inner
  glow and a blurred bloom, each with its own opacity tuned per size and per
  theme (dark stroke `0.26`, inner `0.42`, bloom `0.24` for the default
  size), animated through registered `@property` angles, with a slow hue
  drift. `active` fades in over `0.6s` and out over `0.5s`.
- Few props with excellent defaults: `size`, `colorVariant`, `theme`,
  `strength`, `active`. Pro tuning lives elsewhere.
- Offscreen instances pause, reduced motion is handled, state goes on the
  real control (`aria-busy`, a label, a live region), never on the effect.

## Emil Kowalski

emilkowal.ski, Sonner, Vaul. Skill: `.claude/skills/emil-design-eng`.

**Take the habit of taste as a trained skill.**

- Taste is not preference. It is a trained instinct built by studying great
  work and asking why it feels right. Reverse-engineer interactions you admire:
  slow them down, step through frames, read their easing and origin, and name
  the detail that makes them work.
- Small details compound. Users never notice a correct transform-origin or a
  snappy release after a deliberate press; they notice that the whole thing
  "feels right". Ship the thousand invisible correct details.
- Decide whether to animate before deciding how. Frequency sets the budget:
  things used hundreds of times a day barely move; rare moments can delight.
- Good defaults beat options. Most people never touch a prop, so the default
  timing, easing and look must already be excellent.
- Handle edge cases invisibly: pointer capture during drag, pausing timers on
  hidden tabs, interruptible transitions over keyframes.

## Jakub Krehel

jakub.kr. Skills: `.claude/skills/better-ui`, `better-motion`,
`better-accessibility`.

**Take exactness.**

- Exact values, not vibes. A press scale is `0.96`, not "about 0.95". An
  outline is `oklch(0 0 0 / 0.1)`, not `0.15`. Pick the number on purpose and
  use it everywhere the same detail appears.
- Concentric radii: outer radius equals inner radius plus padding (plus
  border). Nested surfaces that ignore this look subtly wrong.
- Optical over geometric alignment: nudge an icon, a play triangle, an
  asymmetric glyph until it looks centered, because geometric centering often
  does not.
- Priority order is fixed: **polish never outranks a broken interaction.** A
  perfect shadow on a control that fails keyboard users is a failure. Fix
  interaction and accessibility first, then polish.

## Chris Tate's prism color picker

**This is the bar.** Useful, unique, motion-native.

- **A familiar control, reimagined through a real physical metaphor.** It is
  still a color picker, a control every product needs. But the choice is made
  by refracting white light through a draggable prism on a protractor dial;
  the spectrum fans out and lands on a target, and where it lands sets the
  color. The metaphor is not a skin over a slider: it *is* the interaction
  model.
- **Motion comes from the metaphor's physics, not decoration.** Rotating the
  prism changes the refraction angle, so the spectrum sweeps across the
  target. Every movement on screen is a consequence of the user's input
  through the model. Nothing moves "for flair".
- **Instrument-grade detail.** Dial ticks, monospace readouts for hex,
  wavelength in nm, hue and angle. The readouts make it a precise tool, not a
  toy, and they reward close inspection.
- **The test for any proposal:** is there a real-world object or process
  whose physics would make a common control both more understandable and more
  delightful? If the motion could be removed without changing how the
  component works, it is decoration and the idea is weaker.
