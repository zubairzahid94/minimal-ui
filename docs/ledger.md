# Ledger

The record of what this repo has shipped, what was pitched and turned down,
and what not to pitch. Read it before proposing anything; update it whenever a
proposal round ends or a component ships.

## Shipped

| Package | Version at ship | Date | Why it was a real gap |
|---|---|---|---|
| [`filter-light`](../packages/filter-light) | 0.1.0 | 2026-12-28 | Every list narrowed by toggles (issue trackers, inboxes, logs, orders) makes rows vanish when a filter goes on; kit filter chips animate only the chip, none shows which rows a filter took or gives them back where they were. |
| [`reach-light`](../packages/reach-light) | 0.1.0 | 2026-12-28 | Every list with a selection has bulk actions (archive, delete, remove members), yet kit data tables only show a selected count; none shows which rows the action will hit across the scroll, so people scroll up and down to check before they press. |
| [`copy-light`](../packages/copy-light) | 0.1.0 | 2026-12-21 | Every product hands people values to paste (API keys, invite links, install commands), yet kit copy buttons only morph an icon; none shows the extent of what went to the clipboard, so people paste into a scratch field to check. |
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
| Sync slider: settings slider whose lit track is the saved value, light pours toward the thumb while saving and drains back when the server refuses | 2026-W52 | 2026-12-21 | not picked (the owner picked Guide light and Copy light; first replied "1 and 2", then corrected it to "1 and 3") |
| Paste light: text field that shows what it cleaned out of a paste (spaces, zero-width characters, curly quotes, overflow) as labelled amber chips that fall away, with Undo | 2026-W53 | 2026-12-28 | not picked (the owner picked Reach light and Filter light: "PUSH 1 AND 3") |
| Feed light: master switch whose lit wire shows which child switches follow it, with overridden children on a broken stub and required ones fed separately | 2026-W53 | 2026-12-28 | not picked (the owner picked Reach light and Filter light: "PUSH 1 AND 3") |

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
- Pull-to-refresh with an elastic ring or drawn indicator (several on
  21st.dev: Pull refresh, Pull To Refresh, Hand Pull Refresh). Found in
  2026-W52.
- Undo toasts with a draining countdown, including rows that collapse into
  the toast (21st.dev Held Undo Toast, Undo Pill, Undoable Action). Found in
  2026-W52.
- Find-in-text search highlighting (shadcn.io Search Highlight Text, Plate
  Find). Found in 2026-W52.

Add a pattern here when a proposal round's web search finds it already
covered by a free kit.
