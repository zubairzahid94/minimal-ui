# Taste log

What the owner's replies have taught about what lands and what does not.
`docs/inspirations.md` sets the bar; this file records how proposals have
actually scored against it, so each round starts from the last one's lessons
instead of from scratch.

Every proposal round reads this file before generating candidates (step 1 of
`propose-component`) and adds to it after the owner replies (step 7). Write
each lesson as a rule you can check a candidate against, with the round it
came from. When a new lesson contradicts an old one, rewrite the old one; do
not stack contradictions.

## What lands

- **A real product state, made visible with light.** Picked in 2026-W50-2:
  a run in progress (Run rail) and room left in a field (Limit glow). Both
  wrap an element the app already has and show a state the app already
  tracks. The owner: "this is the right taste now. This is the direction I
  want."
- **Jakub Antalik's Libraries.dev is the competitor.** Match its craft
  (layered stroke, inner glow and blurred bloom; tuned opacities per theme;
  `active` fades in and out) and its shape (one wrapper component, driven by
  real state, with placement rules). Win on needs his set does not cover.
  See the Libraries.dev entry in `inspirations.md`.
- **Exact values from the taste skills, visibly applied.** Concentric radii,
  hairline borders at `rgba(255, 255, 255, 0.07)`, an inset top highlight,
  a two-layer shadow, press `0.96`, the `0.25` / `4px` icon cross-fade,
  mono tabular readouts. A surface without these reads as cheap.
- **A control's own round trip, shown on the control.** Picked in 2026-W51:
  Sync switch, a plain settings switch whose light shows the save request
  in flight, the confirm and the rollback. Over a live-data highlight
  (Afterglow) and a dirty-form indicator (Change light), the owner chose
  the one that keeps a familiar control and adds the state every app has
  but never draws (pending, saved, failed). The owner's reply was just
  "implement sync switch and pr". Check: does the candidate keep a control
  people already know and make its server state visible?
- **A real job done end to end in the browser, with light that shows
  where.** Picked in 2026-W52: Guide light (Submit sends a spark up a rail
  to the first field that fails real client validation) and Copy light (a
  beam reads exactly what a real clipboard write took, hidden tail and
  masked middle included). Both work with no simulated server, and in both
  the light answers a question people actually have ("why did Submit do
  nothing", "did it copy all of it"). Sync slider, a sibling of the shipped
  Sync switch that needs a fake server to make its point, was passed over,
  though the owner's first reply was "1 and 2" before correcting it to
  "1 and 3", so it was close. Check: does the light answer a question the
  user would otherwise have to verify by hand, and does the demo prove it
  with no fake backend?
- **Light that travels between a control and the rows it acts on.**
  Picked in 2026-W53: Reach light (a bulk Delete lights every selected row
  it will hit, including rows scrolled out of view, before it deletes) and
  Filter light (rows a filter chip hides fly into the chip and back out).
  Passed over: Paste light (a single field cleaning its own paste) and Feed
  light (a master switch wiring its children). Both picks act on a list
  and answer "what exactly did this control touch, including what I cannot
  see"; both passes kept the light inside one control or one settings
  group. The reply was "PUSH 1 AND 3", the third round in a row where the
  owner took two. Check: does the light connect a control to the many
  items it affects, and does it reveal items out of view or removed?
- **The owner tests on a phone.** Every prototype works by touch, at 390px,
  with no horizontal scroll.

## What does not land

- **Skeuomorphic instruments.** Tape measure, pressure gauge, strip chart
  (2026-W49); jog-shuttle dial, geared clock, gear-lever shifter (2026-W50).
  A physical metaphor is not enough on its own; most of these were judged
  "not useful", and the 2026-W50 set "looks very cheap".
- **New controls nobody asked for.** Reinventing a time picker or a
  segmented control makes users learn something. Prefer an effect that
  makes a control people already use say more.
- **Flat SVG fills and default grays.** One-pixel strokes on `#1a1a1a`
  with no light, depth or material read as a wireframe.

## Open questions

- Light theme. Every prototype so far has been dark only. Libraries.dev
  tunes every effect for both; ask before assuming the owner wants both.
