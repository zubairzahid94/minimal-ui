# Ledger

The record of what this repo has shipped, what was pitched and turned down,
and what not to pitch. Read it before proposing anything; update it whenever a
proposal round ends or a component ships.

## Shipped

| Package | Version at ship | Date | Why it was a real gap |
|---|---|---|---|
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

Add a pattern here when a proposal round's web search finds it already
covered by a free kit.
