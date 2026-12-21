// The component's stylesheet, injected once on first mount (never at import
// time, so `sideEffects: false` stays true). The form gets a gutter on its
// start side for the rail; the light layer is positioned over the form and
// never takes pointer events.
//
// Values: gutter 32px, rail at 12px; nodes 7px (optional 5px, submit 9px);
// spark 10px; halo fades in over 200ms; node and fill changes 150ms (they
// flip as the person types); press 0.96 over 150ms. Cosmetic rules for the
// field message and the submit button sit in :where() so any class you pass
// wins without a fight.

const STYLE_ID = 'guide-light-styles'

const CSS = `
.guidelight {
  --guidelight-ease: cubic-bezier(0.23, 1, 0.32, 1);
  --guidelight-gutter: 32px;
  --guidelight-x: 12px;
  position: relative;
  padding-inline-start: var(--guidelight-gutter);
  -webkit-tap-highlight-color: transparent;
}

.guidelight[data-theme="dark"] {
  --guidelight-ok: oklch(0.8 0.12 var(--guidelight-hue));
  --guidelight-ok-soft: oklch(0.8 0.12 var(--guidelight-hue) / 0.16);
  --guidelight-ok-glow: oklch(0.8 0.12 var(--guidelight-hue) / 0.45);
  --guidelight-warn: oklch(0.82 0.15 70);
  --guidelight-warn-soft: oklch(0.82 0.15 70 / 0.18);
  --guidelight-warn-glow: oklch(0.82 0.15 70 / 0.5);
  --guidelight-warn-dim: oklch(0.5 0.1 70);
  --guidelight-warn-text: oklch(0.86 0.1 70);
  --guidelight-rail: rgba(255, 255, 255, 0.1);
  --guidelight-node: #1c1c1c;
  --guidelight-node-edge: rgba(255, 255, 255, 0.18);
  --guidelight-core: #ffffff;
}

.guidelight[data-theme="light"] {
  --guidelight-ok: oklch(0.6 0.13 var(--guidelight-hue));
  --guidelight-ok-soft: oklch(0.6 0.13 var(--guidelight-hue) / 0.16);
  --guidelight-ok-glow: oklch(0.6 0.13 var(--guidelight-hue) / 0.35);
  --guidelight-warn: oklch(0.7 0.16 60);
  --guidelight-warn-soft: oklch(0.7 0.16 60 / 0.18);
  --guidelight-warn-glow: oklch(0.7 0.16 60 / 0.4);
  --guidelight-warn-dim: oklch(0.82 0.1 70);
  --guidelight-warn-text: oklch(0.5 0.13 55);
  --guidelight-rail: rgba(0, 0, 0, 0.12);
  --guidelight-node: #ffffff;
  --guidelight-node-edge: rgba(0, 0, 0, 0.2);
  --guidelight-core: #fffaf0;
}

.guidelight-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}

.guidelight-rail {
  position: absolute;
  inset-inline-start: calc(var(--guidelight-x) - 0.5px);
  width: 1px;
  background: var(--guidelight-rail);
}

.guidelight-node {
  position: absolute;
  inset-inline-start: var(--guidelight-x);
  width: 7px;
  height: 7px;
  margin-block-start: -3.5px;
  margin-inline-start: -3.5px;
  border-radius: 50%;
  background: var(--guidelight-node);
  box-shadow: 0 0 0 1px var(--guidelight-node-edge);
  transition-property: background-color, box-shadow, scale;
  transition-duration: 150ms;
  transition-timing-function: ease-out;
}

.guidelight-node[data-optional] {
  width: 5px;
  height: 5px;
  margin-block-start: -2.5px;
  margin-inline-start: -2.5px;
  background: transparent;
}

.guidelight-node-submit {
  width: 9px;
  height: 9px;
  margin-block-start: -4.5px;
  margin-inline-start: -4.5px;
}

.guidelight-node[data-state="bad"] {
  background: var(--guidelight-warn-dim);
  box-shadow: 0 0 0 1px var(--guidelight-warn-glow);
}

.guidelight-node[data-state="target"] {
  background: var(--guidelight-warn);
  box-shadow: 0 0 0 3px var(--guidelight-warn-soft), 0 0 12px 2px var(--guidelight-warn-glow);
  scale: 1.3;
}

.guidelight-node[data-state="ok"] {
  background: var(--guidelight-ok);
  box-shadow: 0 0 0 3px var(--guidelight-ok-soft), 0 0 10px 1px var(--guidelight-ok-glow);
}

/* 1px tall at the top of the form; the flight sizes it with translateY and
   scaleY, so it never moves through layout. */
.guidelight-trail {
  position: absolute;
  top: 0;
  inset-inline-start: calc(var(--guidelight-x) - 1px);
  width: 2px;
  height: 1px;
  transform-origin: top;
  border-radius: 1px;
  opacity: 0;
  --guidelight-c: var(--guidelight-warn);
}

.guidelight-trail[data-tone="ok"] {
  --guidelight-c: var(--guidelight-ok);
}

/* Brightest at the head: the top when it climbs, the bottom when it falls. */
.guidelight-trail[data-dir="up"] {
  background: linear-gradient(180deg, var(--guidelight-c), transparent);
}

.guidelight-trail[data-dir="down"] {
  background: linear-gradient(0deg, var(--guidelight-c), transparent);
}

.guidelight-spark {
  position: absolute;
  top: 0;
  inset-inline-start: var(--guidelight-x);
  width: 10px;
  height: 10px;
  margin-top: -5px;
  border-radius: 50%;
  opacity: 0;
  background: var(--guidelight-core);
  --guidelight-c: var(--guidelight-warn);
  --guidelight-g: var(--guidelight-warn-glow);
  box-shadow:
    0 0 0 2px oklch(1 0 0 / 0.5),
    0 0 10px 3px var(--guidelight-c),
    0 0 28px 8px var(--guidelight-g);
}

.guidelight-spark[data-tone="ok"] {
  --guidelight-c: var(--guidelight-ok);
  --guidelight-g: var(--guidelight-ok-glow);
}

/* Where the light lands: a ring that follows the control's own radius. */
.guidelight-halo {
  position: absolute;
  box-shadow:
    0 0 0 1px var(--guidelight-warn),
    0 0 0 4px var(--guidelight-warn-soft),
    0 0 18px -2px var(--guidelight-warn-glow);
  animation: guidelight-halo 200ms ease-out both;
}

@keyframes guidelight-halo {
  from {
    opacity: 0;
  }
}

:where(.guidelight-message) {
  margin: 6px 0 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--guidelight-warn-text);
}

:where(.guidelight-message[hidden]) {
  display: none;
}

/* Submit */
:where(.guidelight-submit) {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 48px;
  padding: 0 14px 0 16px;
  overflow: hidden;
  border-radius: 12px;
  border: 1px solid transparent;
  font: inherit;
  font-size: 15px;
  font-weight: 550;
  cursor: pointer;
  touch-action: manipulation;
  transition-property: scale, box-shadow;
  transition-duration: 150ms;
  transition-timing-function: ease-out;
}

:where(.guidelight[data-theme="dark"] .guidelight-submit) {
  background: linear-gradient(180deg, #f4f4f4, #dcdcdc);
  color: #111111;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8), 0 1px 2px rgba(0, 0, 0, 0.5), 0 6px 16px -6px rgba(0, 0, 0, 0.6);
}

:where(.guidelight[data-theme="light"] .guidelight-submit) {
  background: linear-gradient(180deg, #2a2a2a, #161616);
  color: #ffffff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 1px 2px rgba(0, 0, 0, 0.25), 0 6px 16px -6px rgba(0, 0, 0, 0.35);
}

.guidelight-submit:not(:disabled):not([data-static]):active {
  scale: 0.96;
}

.guidelight-submit:focus-visible {
  outline: 2px solid var(--guidelight-ok);
  outline-offset: 2px;
}

.guidelight-submit[data-done] {
  box-shadow: 0 0 0 1px var(--guidelight-ok), 0 0 24px -4px var(--guidelight-ok-glow);
}

.guidelight-label,
.guidelight-count {
  position: relative;
}

/* The bottom edge fills with each counted field that passes. */
.guidelight-fill {
  position: absolute;
  inset: auto 0 0 0;
  height: 2px;
  transform-origin: left;
  background: var(--guidelight-ok);
  transition: transform 150ms ease-out;
}

[dir="rtl"] .guidelight-fill {
  transform-origin: right;
}

:where(.guidelight-count) {
  padding: 2px 6px;
  border-radius: 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  background: color-mix(in oklab, currentColor 8%, transparent);
  opacity: 0.7;
}

.guidelight-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .guidelight-node {
    transition-property: background-color, box-shadow;
  }
  .guidelight-node[data-state="target"] {
    scale: 1;
  }
  .guidelight-fill {
    transition: none;
  }
  .guidelight-spark,
  .guidelight-trail {
    display: none;
  }
}

@media (forced-colors: active) {
  .guidelight-spark,
  .guidelight-trail {
    display: none;
  }
  .guidelight-rail {
    background: CanvasText;
  }
  .guidelight-node {
    background: Canvas;
    box-shadow: none;
    border: 1px solid CanvasText;
  }
  .guidelight-node[data-state="target"],
  .guidelight-node[data-state="bad"] {
    background: Mark;
  }
  .guidelight-node[data-state="ok"] {
    background: Highlight;
  }
  .guidelight-halo {
    box-shadow: none;
    outline: 2px solid Mark;
  }
  .guidelight-fill {
    background: Highlight;
  }
}
`

export function injectStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = CSS
  document.head.appendChild(style)
}
