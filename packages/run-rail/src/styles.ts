/**
 * The component's stylesheet, rendered as a <style> element by RunRail so
 * the package needs no CSS import and still renders correctly on the server.
 * Every selector is prefixed `runrail-` and scoped under `.runrail`.
 *
 * Values: lamp 24px, rows 10px/16px padding, light travel 700ms on
 * cubic-bezier(0.23, 1, 0.32, 1), check draw 300ms, colour changes 150 to
 * 300ms ease-out. Hues come from --runrail-h on each step (set inline).
 */
export const RUN_RAIL_CSS = `
.runrail {
  --runrail-ease: cubic-bezier(0.23, 1, 0.32, 1);
  --runrail-lamp: 24px;
  --runrail-groove: rgba(255, 255, 255, 0.07);
  --runrail-ring-idle: rgba(255, 255, 255, 0.24);
  --runrail-core-idle: #1c1c1c;
  --runrail-text: rgba(255, 255, 255, 0.92);
  --runrail-text-done: rgba(255, 255, 255, 0.7);
  --runrail-text-idle: rgba(255, 255, 255, 0.5);
  --runrail-text-detail: rgba(255, 255, 255, 0.52);
  --runrail-time: rgba(255, 255, 255, 0.5);
  --runrail-time-live: rgba(255, 255, 255, 0.78);
  --runrail-check: #0b0b0b;
  --runrail-l: 0.82;
  --runrail-fail: oklch(0.7 0.19 25);
  --runrail-fail-text: oklch(0.78 0.12 25);
  --runrail-sweep-l: 0.9;
  position: relative;
}

/* The positioning box for the rail and the list. Lamps are measured in its
   coordinates, so padding or borders on the root never shift the rail. */
.runrail-track {
  position: relative;
  padding: 8px 0;
}

.runrail[data-theme="light"] {
  --runrail-groove: rgba(0, 0, 0, 0.08);
  --runrail-ring-idle: rgba(0, 0, 0, 0.28);
  --runrail-core-idle: #ffffff;
  --runrail-text: rgba(0, 0, 0, 0.88);
  --runrail-text-done: rgba(0, 0, 0, 0.62);
  --runrail-text-idle: rgba(0, 0, 0, 0.58);
  --runrail-text-detail: rgba(0, 0, 0, 0.6);
  --runrail-time: rgba(0, 0, 0, 0.58);
  --runrail-time-live: rgba(0, 0, 0, 0.78);
  --runrail-check: #ffffff;
  --runrail-l: 0.62;
  --runrail-fail: oklch(0.6 0.21 25);
  --runrail-fail-text: oklch(0.52 0.18 25);
  /* Dark enough to keep the running label above 4.5:1 on a light surface
     as the sweep passes. */
  --runrail-sweep-l: 0.45;
}

.runrail-list {
  position: relative;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* The rail: a groove, with the light as a scaled layer inside it. */
.runrail-rail {
  position: absolute;
  inset-inline-start: calc(16px + var(--runrail-lamp) / 2 - 1px);
  width: 2px;
  border-radius: 1px;
  background: var(--runrail-groove);
  pointer-events: none;
}

.runrail-fill {
  position: absolute;
  inset: 0;
  border-radius: 1px;
  transition: clip-path 700ms var(--runrail-ease), filter 300ms ease-out, opacity 200ms ease-out;
}

.runrail-fill[data-failed] {
  filter: saturate(0.35) brightness(0.8);
}

/* The bright head of the light where it pours into a lamp. */
.runrail-glow {
  position: absolute;
  left: 50%;
  top: 0;
  width: 28px;
  height: 28px;
  margin: -14px 0 0 -14px;
  border-radius: 50%;
  background: radial-gradient(closest-side, oklch(0.85 0.12 var(--runrail-h) / 0.55), transparent);
  transition: transform 700ms var(--runrail-ease), opacity 300ms ease-out;
}

.runrail-glow[data-failed] {
  background: radial-gradient(closest-side, oklch(0.7 0.2 25 / 0.55), transparent);
}

.runrail[data-theme="light"] .runrail-glow {
  opacity: 0.6;
}

.runrail-step {
  position: relative;
  display: grid;
  grid-template-columns: var(--runrail-lamp) minmax(0, 1fr) auto;
  align-items: start;
  column-gap: 12px;
  padding: 10px 16px;
}

/* Lamp */
.runrail-lamp {
  position: relative;
  width: var(--runrail-lamp);
  height: var(--runrail-lamp);
  display: grid;
  place-items: center;
  margin-top: -2px;
}

/* The core is always 18px and scales down to 8px (0.444) while queued or
   running, so growing into a done lamp is a transform, not a layout change.
   Shadows on the small core are drawn 2.25x so they read at their visual
   size after the scale. */
.runrail-core {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--runrail-core-idle);
  box-shadow: inset 0 0 0 2.25px var(--runrail-ring-idle);
  scale: 0.444;
  transition:
    scale 300ms var(--runrail-ease),
    background-color 300ms ease-out,
    box-shadow 300ms ease-out;
}

.runrail-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  opacity: 0;
  transition: opacity 200ms ease-out;
}

.runrail-icon {
  position: absolute;
  width: 16px;
  height: 16px;
  fill: none;
  stroke: var(--runrail-check);
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.runrail-icon path {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  transition: stroke-dashoffset 300ms var(--runrail-ease) 120ms;
}

.runrail-step[data-status="running"] .runrail-core {
  background: oklch(var(--runrail-l) 0.14 var(--runrail-h));
  box-shadow:
    0 0 0 6.75px oklch(0.75 0.15 var(--runrail-h) / 0.18),
    0 0 31.5px oklch(0.75 0.17 var(--runrail-h) / 0.7);
}

.runrail-step[data-status="running"] .runrail-ring {
  opacity: 1;
  box-shadow: inset 0 0 0 1.5px oklch(var(--runrail-l) 0.12 var(--runrail-h) / 0.5);
}

.runrail-step[data-status="done"] .runrail-core,
.runrail-step[data-status="failed"] .runrail-core {
  scale: 1;
  background: oklch(calc(var(--runrail-l) + 0.02) 0.12 var(--runrail-h));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.45),
    0 0 10px oklch(0.75 0.15 var(--runrail-h) / 0.35);
}

.runrail-step[data-status="failed"] .runrail-core {
  background: var(--runrail-fail);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    0 0 14px oklch(0.65 0.2 25 / 0.6);
}

.runrail-step[data-status="done"] .runrail-icon path,
.runrail-step[data-status="failed"] .runrail-icon path {
  stroke-dashoffset: 0;
}

.runrail-step[data-status="skipped"] .runrail-core {
  background: transparent;
  box-shadow: inset 0 0 0 2.25px var(--runrail-ring-idle);
  opacity: 0.6;
}

/* Text */
.runrail-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.runrail-label {
  font-size: 14px;
  line-height: 20px;
  color: var(--runrail-text-idle);
  transition: color 200ms ease-out;
}

.runrail-step[data-status="running"] .runrail-label,
.runrail-step[data-status="failed"] .runrail-label {
  color: var(--runrail-text);
}

.runrail-step[data-status="done"] .runrail-label {
  color: var(--runrail-text-done);
}

.runrail-step[data-status="skipped"] .runrail-label {
  text-decoration: line-through;
  text-decoration-color: var(--runrail-ring-idle);
}

/* The detail line opens under the running or failed step. */
.runrail-detail-wrap {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 300ms var(--runrail-ease), opacity 200ms ease-out;
}

.runrail-detail {
  overflow: hidden;
  overflow-wrap: anywhere;
  font-family: ui-monospace, "SF Mono", "Roboto Mono", Menlo, monospace;
  font-size: 12px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
  color: var(--runrail-text-detail);
}

.runrail-step[data-status="running"] .runrail-detail-wrap,
.runrail-step[data-status="failed"] .runrail-detail-wrap {
  grid-template-rows: 1fr;
  opacity: 1;
  padding-top: 2px;
}

.runrail-step[data-status="failed"] .runrail-detail {
  color: var(--runrail-fail-text);
}

.runrail-time {
  font-family: ui-monospace, "SF Mono", "Roboto Mono", Menlo, monospace;
  font-size: 12px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  color: var(--runrail-time);
}

.runrail-step[data-status="running"] .runrail-time {
  color: var(--runrail-time-live);
}

.runrail-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* Movement, spin and sweep only run when the user allows motion. */
@media (prefers-reduced-motion: no-preference) {
  .runrail-step[data-status="running"] .runrail-ring {
    box-shadow: none;
    background: conic-gradient(from 0deg, transparent 0 62%, oklch(var(--runrail-l) 0.13 var(--runrail-h)) 92%, transparent 100%);
    -webkit-mask: radial-gradient(closest-side, transparent calc(100% - 1.5px), #000 calc(100% - 1px));
    mask: radial-gradient(closest-side, transparent calc(100% - 1.5px), #000 calc(100% - 1px));
    animation: runrail-spin 1.1s linear infinite;
  }

  .runrail-step[data-status="running"] .runrail-core {
    animation: runrail-breathe 1.6s ease-in-out infinite;
  }

  .runrail-step[data-status="running"] .runrail-label {
    background: linear-gradient(
      90deg,
      var(--runrail-text) 0%,
      var(--runrail-text) 40%,
      oklch(var(--runrail-sweep-l) 0.12 var(--runrail-h)) 50%,
      var(--runrail-text) 60%,
      var(--runrail-text) 100%
    );
    background-size: 250% 100%;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: runrail-sweep 2.2s linear infinite;
  }

  .runrail-step[data-status="failed"] .runrail-core {
    animation: runrail-flash 600ms ease-out 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .runrail-fill,
  .runrail-glow {
    transition: opacity 200ms ease-out;
  }

  .runrail-icon path,
  .runrail-detail-wrap {
    transition: none;
  }

  /* The lamp changes size and colour at once instead of growing. */
  .runrail-core {
    transition: background-color 200ms ease-out, box-shadow 200ms ease-out;
  }
}

@keyframes runrail-spin {
  to {
    rotate: 360deg;
  }
}

@keyframes runrail-breathe {
  50% {
    box-shadow:
      0 0 0 11.25px oklch(0.75 0.15 var(--runrail-h) / 0.1),
      0 0 49.5px oklch(0.75 0.17 var(--runrail-h) / 0.9);
  }
}

@keyframes runrail-sweep {
  from {
    background-position: 100% 0;
  }
  to {
    background-position: -150% 0;
  }
}

@keyframes runrail-flash {
  0% {
    box-shadow: 0 0 0 0 oklch(0.7 0.2 25 / 0.8), 0 0 28px oklch(0.65 0.22 25);
  }
  100% {
    box-shadow:
      0 0 0 10px oklch(0.7 0.2 25 / 0),
      0 0 14px oklch(0.65 0.2 25 / 0.6);
  }
}

@media (forced-colors: active) {
  .runrail-fill,
  .runrail-glow {
    display: none;
  }

  .runrail-core {
    forced-color-adjust: none;
    background: Canvas;
    box-shadow: inset 0 0 0 2.25px CanvasText;
  }

  .runrail-step[data-status="running"] .runrail-core,
  .runrail-step[data-status="done"] .runrail-core,
  .runrail-step[data-status="failed"] .runrail-core {
    background: Highlight;
  }
}
`
