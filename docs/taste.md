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
- **Status decoration on top of a simulated backend.** 2026-W51-2: Live
  link (connection pill), Recharge button (resend cooldown) and Vote button
  (optimistic upvote) were all rejected: "none of this is functional or
  usuable". Each showed a state that only existed because the demo faked a
  server, and none of them let the person get a real task done. Sync switch
  landed because it is a control you operate; these were indicators you
  watch. Check: does the prototype do its real job end to end in the
  browser (real input, real output, no "simulate failure" toggles needed to
  see the point), and would a developer install it instead of building
  that control themselves?
- **Functional but plain.** 2026-W51-3: Rewind (text history scrubber),
  Ink field (signature pad) and Lasso select (grid multi-select) all worked
  for real and were rejected: "niether looks impressive nor usefull". Doing
  a real job is not enough on its own, and a commodity control with tidy
  styling is not impressive. Together with 2026-W51-2, the rule is that a
  candidate needs both halves at once: a control people need every day,
  and a light or motion idea that makes someone stop and look, at the level
  of Run rail and Sync switch. Check both before building; if either half
  is weak, cut it.
- **Flat SVG fills and default grays.** One-pixel strokes on `#1a1a1a`
  with no light, depth or material read as a wireframe.

## Open questions

- Light theme. Every prototype so far has been dark only. Libraries.dev
  tunes every effect for both; ask before assuming the owner wants both.
