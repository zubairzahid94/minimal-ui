# Ledger

The record of what this repo has shipped, what was pitched and turned down,
and what not to pitch. Read it before proposing anything; update it whenever a
proposal round ends or a component ships.

## Shipped

| Package | Version at ship | Date | Why it was a real gap |
|---|---|---|---|
| [`sync-switch`](../packages/sync-switch) | 0.1.0 | 2026-12-16 | Every settings toggle writes to a server, yet kit switches have no pending or failed state and useOptimistic has no UI; nothing shows a control's own round trip or its rollback. |
| [`limit-glow`](../packages/limit-glow) | 0.1.0 | 2026-12-08 | Every limited field (posts, prompts, SMS, meta descriptions) needs a length cue; kits add a separate counter, none makes the field's own border the meter or moves the overflowing text out of the field. |
| [`@zubairzahid94/run-rail`](../packages/run-rail) | 0.1.0 | 2026-12-08 | Multi-step runs (agents, deploys, imports) are everywhere, yet Libraries.dev covers only single waiting states and the kits ship plain step lists; nothing shows progress as light moving between steps. |
| [`hold-to-confirm`](../packages/hold-to-confirm) | 0.1.0 | 2026-08-26 | Press-and-hold confirmation for destructive actions is a common product need, yet none of the big free kits ships it as a headline component. |

## Proposed and rejected

One row per rejected proposal. "Reason" is the owner's words when given,
otherwise "not picked". A rejected idea may be re-pitched only if the pitch
addresses the reason.

| Idea | Week | Date | Reason |
|---|---|---|---|
| Tape measure: numeric input as a retractable tape, flick to coast, settles on whole units | 2026-W49 | 2026-12-02 | Owner: "I do not like any of these, the tape measure looks useful". Useful, but did not land. |
| Pressure gauge: password strength meter with a spring-driven needle | 2026-W49 | 2026-12-02 | Owner: not useful ("all other not"). |
| Strip-chart recorder: live metric chart with paper feed and a pen carriage | 2026-W49 | 2026-12-02 | Owner: not useful ("all other not"). |
| Jog-shuttle scrubber: timeline seek as a flywheel jog wheel inside a spring-return shuttle ring | 2026-W50 | 2026-12-08 | Owner: "the component looks very cheap, and are not useful. Nobody's gonna use them as well, and doesn't impress me." Asked for polish from the UI skills and pointed at vibrant.design. |
| Geared clock time picker: minute hand drives the hour hand through one gear train, day and night disc sets AM or PM | 2026-W50 | 2026-12-08 | Owner: "the component looks very cheap, and are not useful. Nobody's gonna use them as well, and doesn't impress me." Asked for polish from the UI skills and pointed at vibrant.design. |
| Gated shifter: segmented control as a gear lever whose slot doglegs before the risky option | 2026-W50 | 2026-12-08 | Owner: "the component looks very cheap, and are not useful. Nobody's gonna use them as well, and doesn't impress me." Asked for polish from the UI skills and pointed at vibrant.design. |
| Secret glass: secret field under frosted glass that wipes clear from the tap point and regrows as the auto-hide countdown | 2026-W50-2 | 2026-12-08 | not picked (the owner picked Run rail and Limit glow from this round) |
| Afterglow: changed values in a live table flash white-hot and cool like phosphor, so brightness reads as age | 2026-W51 | 2026-12-16 | not picked (the owner picked Sync switch) |
| Change light: edited fields light their gutter and send a spark into a Save button with one socket per field | 2026-W51 | 2026-12-16 | not picked (the owner picked Sync switch) |
| Live link: realtime connection pill that pulses with real messages, shows reconnect backoff as an arc and holds offline edits as dots | 2026-W51-2 | 2026-12-16 | Owner: "none of this is functional or usuable, drop these try another round" |
| Recharge button: resend-code button that refills over its cooldown and answers an early press with the time left | 2026-W51-2 | 2026-12-16 | Owner: "none of this is functional or usuable, drop these try another round" |
| Vote button: optimistic upvote whose light rises while the vote saves, latches, or rolls the count back | 2026-W51-2 | 2026-12-16 | Owner: "none of this is functional or usuable, drop these try another round" |
| Rewind: text field with a scrubber that drags back through its real edit history, then restores a version | 2026-W51-3 | 2026-12-16 | Owner: "niether looks impressive nor usefull" |
| Ink field: signature input whose stroke thins and swells with pen speed, exports a PNG, with a typed fallback | 2026-W51-3 | 2026-12-16 | Owner: "niether looks impressive nor usefull" |
| Lasso select: drag a box or hold and slide to select across a photo grid, with delete and undo | 2026-W51-3 | 2026-12-16 | Owner: "niether looks impressive nor usefull" |

## Saturated patterns to avoid

Already headline components in the big free kits (Magic UI, Aceternity, React
Bits and similar). Do not pitch these, or thin variations of them. From the
gap analysis in
[the hold-to-confirm design spec](superpowers/specs/2026-08-26-hold-to-confirm-design.md).

- Spotlight cards and tilt cards
- Magnetic buttons
- Marquees
- Text scramble
- Animated borders and beams
- Gradient backgrounds
- Floating docks
- Number tickers
- Confetti
- Glowing or rippling file dropzones (cult/ui Halo Dropzone, several on
  21st.dev). Found in 2026-W50-2.
- AI inline-edit diffs that stream a rewrite in place (Kokonut UI AI Inline
  Edit). Found in 2026-W50-2.
- Streaming-text word fades and tinted carets (assistant-ui, Streamdown).
  Found in 2026-W50-2.
- Floating "unsaved changes" save bars with Save and Reset (21st.dev,
  several). Found in 2026-W51.
- Attachment chips with upload states and a progress shimmer (shadcn/ui
  Attachment, assistant-ui). Found in 2026-W51-2.
- Countdown "Resend code" buttons (shadcn.io, 21st.dev). Found in
  2026-W51-2.
- Swipe actions on list rows (Motion's shadcn registry, several on
  21st.dev). Found in 2026-W51-3.
- Avatar and image croppers with pinch and pan (shadcn.io, react-easy-crop).
  Found in 2026-W51-3.
- Tag and recipient chip inputs (Emblor, shadcn.io). Found in 2026-W51-3.
- Focal-point pickers with live crop previews (Kokonut UI). Found in
  2026-W51-3.
- Figma-style scrub number inputs and voice-note waveform players (many on
  21st.dev). Found in 2026-W51-3.

Add a pattern here when a proposal round's web search finds it already
covered by a free kit.
