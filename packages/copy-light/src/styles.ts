// The component's stylesheet, injected once on first mount (never at import
// time, so `sideEffects: false` stays true). The light's hue arrives as
// --copyl-hue on the root.
//
// Values: field radius 12px around a 4px inset, button radius 8px (12 = 8 +
// 4); button 44 x 36 with a 44px tall hit area; press 0.96 over 150ms; icon
// cross-fade scale 0.25 to 1, 4px blur, 300ms cubic-bezier(0.2, 0, 0, 1);
// catch 800ms; afterglow 900ms.

const STYLE_ID = 'copy-light-styles'

const CSS = `
.copyl {
  --copyl-swap: cubic-bezier(0.2, 0, 0, 1);
  --copyl-font: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
  display: flex;
  flex-direction: column;
  min-width: 0;
  -webkit-tap-highlight-color: transparent;
}

.copyl[data-theme="dark"] {
  --copyl-field: rgba(0, 0, 0, 0.3);
  --copyl-field-edge: inset 0 1px 2px rgba(0, 0, 0, 0.5), inset 0 0 0 1px rgba(255, 255, 255, 0.07);
  --copyl-text: rgba(255, 255, 255, 0.8);
  --copyl-faint: rgba(255, 255, 255, 0.55);
  --copyl-dots: rgba(255, 255, 255, 0.38);
  --copyl-ln: rgba(255, 255, 255, 0.28);
  --copyl-btn: rgba(255, 255, 255, 0.06);
  --copyl-btn-solid: #1d1d1d;
  --copyl-btn-hover: rgba(255, 255, 255, 0.1);
  --copyl-btn-edge: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 0 0 1px rgba(255, 255, 255, 0.07);
  --copyl-btn-fg: rgba(255, 255, 255, 0.85);
  --copyl-lit: oklch(0.97 0.05 var(--copyl-hue));
  --copyl-glow: oklch(0.86 0.11 var(--copyl-hue));
  --copyl-done: oklch(0.88 0.1 var(--copyl-hue));
  --copyl-ring: oklch(0.86 0.11 var(--copyl-hue));
  --copyl-fail: oklch(0.8 0.12 25);
  --copyl-rule: rgba(255, 255, 255, 0.06);
}

.copyl[data-theme="light"] {
  --copyl-field: rgba(0, 0, 0, 0.035);
  --copyl-field-edge: inset 0 1px 2px rgba(0, 0, 0, 0.06), inset 0 0 0 1px rgba(0, 0, 0, 0.09);
  --copyl-text: rgba(0, 0, 0, 0.78);
  --copyl-faint: rgba(0, 0, 0, 0.62);
  --copyl-dots: rgba(0, 0, 0, 0.35);
  --copyl-ln: rgba(0, 0, 0, 0.3);
  --copyl-btn: #ffffff;
  --copyl-btn-solid: #ffffff;
  --copyl-btn-hover: #f6f6f6;
  --copyl-btn-edge: 0 0 0 1px rgba(0, 0, 0, 0.08), 0 1px 2px -1px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04);
  --copyl-btn-fg: rgba(0, 0, 0, 0.78);
  --copyl-lit: oklch(0.46 0.12 var(--copyl-hue));
  --copyl-glow: oklch(0.8 0.13 var(--copyl-hue));
  --copyl-done: oklch(0.5 0.13 var(--copyl-hue));
  --copyl-ring: oklch(0.52 0.14 var(--copyl-hue));
  --copyl-fail: oklch(0.55 0.19 25);
  --copyl-rule: rgba(0, 0, 0, 0.07);
}

.copyl-field {
  position: relative;
  display: flex;
  align-items: stretch;
  gap: 4px;
  padding: 4px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: var(--copyl-field);
  box-shadow: var(--copyl-field-edge);
}

.copyl[data-kind="block"] .copyl-field {
  flex-direction: column;
  gap: 0;
}

.copyl-box {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  padding: 0 8px;
  overflow: hidden;
  /* Fade the cut-off end, so a truncated value reads as truncated. */
  -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 24px), transparent);
  mask-image: linear-gradient(90deg, #000 calc(100% - 24px), transparent);
}

.copyl[data-kind="block"] .copyl-box {
  display: block;
  padding: 8px 8px 6px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  -webkit-mask-image: none;
  mask-image: none;
}

.copyl-mover {
  position: relative;
  flex-shrink: 0;
}

.copyl[data-kind="block"] .copyl-mover {
  display: inline-block;
  min-width: 100%;
}

.copyl-text {
  font-family: var(--copyl-font);
  font-size: 13px;
  line-height: 36px;
  white-space: pre;
  color: var(--copyl-text);
}

.copyl[data-kind="block"] .copyl-text {
  line-height: 22px;
}

.copyl-line {
  display: block;
}

.copyl-ln {
  display: inline-block;
  width: 2.2ch;
  margin-right: 1ch;
  text-align: right;
  color: var(--copyl-ln);
  user-select: none;
  -webkit-user-select: none;
}

.copyl-dots {
  letter-spacing: -0.04em;
  color: var(--copyl-dots);
}

/* The lit copy: the same text in the light colour, revealed behind the beam. */
.copyl-lit {
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
  color: var(--copyl-lit);
  text-shadow:
    0 0 6px color-mix(in oklch, var(--copyl-glow) 90%, transparent),
    0 0 14px color-mix(in oklch, var(--copyl-glow) 50%, transparent);
}

.copyl-lit .copyl-dots,
.copyl-lit .copyl-ln {
  color: var(--copyl-lit);
}

.copyl-beam {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 24px;
  margin-left: -12px;
  opacity: 0;
  pointer-events: none;
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in oklch, var(--copyl-glow) 25%, transparent) 40%,
    color-mix(in oklch, var(--copyl-lit) 90%, transparent) 50%,
    transparent 52%
  );
}

.copyl[data-kind="block"] .copyl-beam {
  right: 0;
  bottom: auto;
  width: auto;
  height: 12px;
  margin: -6px 0 0;
  background: linear-gradient(
    180deg,
    transparent,
    color-mix(in oklch, var(--copyl-glow) 25%, transparent) 40%,
    color-mix(in oklch, var(--copyl-lit) 90%, transparent) 50%,
    transparent 54%
  );
}

/* Block: the scan ends in a bottom bar that holds the readout and the button. */
.copyl-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 0 0 8px;
  box-shadow: inset 0 1px 0 var(--copyl-rule);
}

.copyl-under {
  padding: 6px 2px 0;
}

.copyl-readout {
  min-width: 0;
  font-family: var(--copyl-font);
  font-size: 11px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
  color: var(--copyl-faint);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 200ms ease-out;
}

.copyl[data-phase="copied"] .copyl-readout {
  color: var(--copyl-done);
}

.copyl[data-phase="failed"] .copyl-readout {
  color: var(--copyl-fail);
}

/* Button */
.copyl-btn {
  position: relative;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 44px;
  height: 36px;
  margin: 0;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 8px;
  background: var(--copyl-btn);
  box-shadow: var(--copyl-btn-edge);
  color: var(--copyl-btn-fg);
  cursor: pointer;
  touch-action: manipulation;
  transition-property: scale, background-color, color;
  transition-duration: 150ms;
  transition-timing-function: ease-out;
}

.copyl[data-kind="block"] .copyl-btn {
  background: var(--copyl-btn-solid);
}

/* 44px tall hit area without growing the visible button. */
.copyl-btn::before {
  content: "";
  position: absolute;
  inset: -4px 0;
}

@media (hover: hover) {
  .copyl-btn:hover {
    background: var(--copyl-btn-hover);
  }
}

.copyl-btn:active {
  scale: 0.96;
}

.copyl-btn:focus-visible {
  outline: 2px solid var(--copyl-ring);
  outline-offset: 2px;
}

.copyl-btn[data-copied] {
  color: var(--copyl-done);
}

.copyl-icon {
  grid-area: 1 / 1;
  display: grid;
  transition-property: opacity, scale, filter;
  transition-duration: 300ms;
  transition-timing-function: var(--copyl-swap);
}

.copyl-icon-check,
.copyl-btn[data-copied] .copyl-icon-copy {
  opacity: 0;
  scale: 0.25;
  filter: blur(4px);
}

.copyl-btn[data-copied] .copyl-icon-check {
  opacity: 1;
  scale: 1;
  filter: blur(0);
}

/* The beam lands: the button's edge catches the light once. */
.copyl-catch {
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  opacity: 0;
  pointer-events: none;
  box-shadow:
    inset 0 0 0 1px color-mix(in oklch, var(--copyl-glow) 90%, transparent),
    inset 0 0 12px color-mix(in oklch, var(--copyl-glow) 45%, transparent),
    0 0 18px -2px color-mix(in oklch, var(--copyl-glow) 60%, transparent);
}

.copyl-catch[data-on] {
  animation: copyl-catch 800ms ease-out both;
}

@keyframes copyl-catch {
  0%,
  20% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}

.copyl-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

@media (prefers-reduced-motion: reduce) {
  .copyl-icon {
    transition-property: opacity;
  }
  .copyl-icon-check,
  .copyl-btn[data-copied] .copyl-icon-copy,
  .copyl-btn[data-copied] .copyl-icon-check {
    scale: 1;
    filter: none;
  }
}

@media (forced-colors: active) {
  .copyl-lit,
  .copyl-beam,
  .copyl-catch {
    display: none;
  }
  .copyl-field {
    border-color: CanvasText;
  }
  .copyl-btn {
    border-color: ButtonText;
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
