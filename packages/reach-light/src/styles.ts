// The component's stylesheet, injected once on first mount (never at import
// time, so `sideEffects: false` stays true). The light's hue arrives as
// --reachl-hue on the root.
//
// Values: lit layer fades in over 240ms, 28ms apart by distance from the
// button, within 260ms; fold 360ms cubic-bezier(0.23, 1, 0.32, 1); rail
// 6px with 3px glints; edge buttons 28px tall with a 44px hit area; press
// 0.96 over 150ms; catch 700ms; hairline rgba(255, 255, 255, 0.07).

const STYLE_ID = 'reach-light-styles'

const CSS = `
.reachl {
  --reachl-ease: cubic-bezier(0.23, 1, 0.32, 1);
  position: relative;
  -webkit-tap-highlight-color: transparent;
}

.reachl[data-theme="dark"] {
  --reachl-hot: oklch(0.78 0.15 var(--reachl-hue));
  --reachl-glow: oklch(0.72 0.17 var(--reachl-hue) / 0.55);
  --reachl-wash: oklch(0.72 0.17 var(--reachl-hue) / 0.2);
  --reachl-wash-end: oklch(0.72 0.17 var(--reachl-hue) / 0.05);
  --reachl-edge-lit: oklch(0.78 0.15 var(--reachl-hue) / 0.35);
  --reachl-rail: rgba(255, 255, 255, 0.05);
  --reachl-thumb: rgba(255, 255, 255, 0.12);
  --reachl-glint: rgba(255, 255, 255, 0.5);
  --reachl-pill: #1c1c1c;
  --reachl-pill-edge: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 0 0 1px rgba(255, 255, 255, 0.08), 0 4px 12px rgba(0, 0, 0, 0.5);
  --reachl-pill-fg: rgba(255, 255, 255, 0.82);
  --reachl-pill-lit-fg: oklch(0.92 0.08 var(--reachl-hue));
  --reachl-btn: rgba(255, 255, 255, 0.07);
  --reachl-btn-hover: rgba(255, 255, 255, 0.11);
  --reachl-btn-edge: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 0 0 1px rgba(255, 255, 255, 0.08);
  --reachl-btn-fg: rgba(255, 255, 255, 0.92);
  --reachl-armed: oklch(0.55 0.17 var(--reachl-hue));
  --reachl-armed-edge: oklch(0.7 0.17 var(--reachl-hue));
  --reachl-armed-fg: #fff;
}

.reachl[data-theme="light"] {
  --reachl-hot: oklch(0.6 0.19 var(--reachl-hue));
  --reachl-glow: oklch(0.65 0.19 var(--reachl-hue) / 0.4);
  --reachl-wash: oklch(0.7 0.16 var(--reachl-hue) / 0.16);
  --reachl-wash-end: oklch(0.7 0.16 var(--reachl-hue) / 0.04);
  --reachl-edge-lit: oklch(0.6 0.19 var(--reachl-hue) / 0.4);
  --reachl-rail: rgba(0, 0, 0, 0.05);
  --reachl-thumb: rgba(0, 0, 0, 0.1);
  --reachl-glint: rgba(0, 0, 0, 0.4);
  --reachl-pill: #fff;
  --reachl-pill-edge: 0 0 0 1px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.08);
  --reachl-pill-fg: rgba(0, 0, 0, 0.75);
  --reachl-pill-lit-fg: oklch(0.45 0.17 var(--reachl-hue));
  --reachl-btn: #fff;
  --reachl-btn-hover: #f4f4f4;
  --reachl-btn-edge: 0 0 0 1px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
  --reachl-btn-fg: rgba(0, 0, 0, 0.85);
  --reachl-armed: oklch(0.55 0.19 var(--reachl-hue));
  --reachl-armed-edge: oklch(0.5 0.19 var(--reachl-hue));
  --reachl-armed-fg: #fff;
}

/* Scroll frame: the app's rows in a viewport, the marks over them, the rail
   and the edge buttons on top. Give it a height or a max-height. */
.reachl-scroll {
  position: relative;
  display: grid;
  grid-template-rows: minmax(0, 1fr);
  min-height: 0;
}

.reachl-view {
  position: relative;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.reachl-scroll[data-rail] .reachl-view {
  padding-right: 14px;
  scrollbar-width: none;
}

.reachl-scroll[data-rail] .reachl-view::-webkit-scrollbar {
  display: none;
}

.reachl-marks {
  position: absolute;
  inset: 0 auto auto 0;
  width: 0;
  height: 0;
  pointer-events: none;
  z-index: 1;
}

/* The reach on one row: a wash, a hairline and a lit leading bar. */
.reachl-mark {
  position: absolute;
  border-radius: 10px;
  opacity: 0;
  background: linear-gradient(90deg, var(--reachl-wash), var(--reachl-wash-end) 60%, transparent);
  box-shadow: inset 0 0 0 1px var(--reachl-edge-lit);
  transition: opacity 150ms ease-out;
}

.reachl-mark::before {
  content: "";
  position: absolute;
  left: 0;
  top: 25%;
  bottom: 25%;
  width: 2px;
  border-radius: 2px;
  background: var(--reachl-hot);
  box-shadow: 0 0 8px var(--reachl-glow);
}

.reachl[data-armed] .reachl-mark {
  opacity: 1;
  transition-duration: 240ms;
  transition-delay: var(--reachl-d, 0ms);
}

.reachl[data-folding] .reachl-mark {
  opacity: 0;
  transition-duration: 120ms;
  transition-delay: 0ms;
}

/* Rail: the list in miniature. */
.reachl-rail {
  position: absolute;
  top: 8px;
  bottom: 8px;
  right: 4px;
  width: 6px;
  border-radius: 3px;
  background: var(--reachl-rail);
  pointer-events: none;
  z-index: 2;
}

.reachl-thumb {
  position: absolute;
  left: 0;
  right: 0;
  border-radius: 3px;
  background: var(--reachl-thumb);
}

.reachl-glint {
  position: absolute;
  left: -1px;
  right: -1px;
  height: 3px;
  margin-top: -1.5px;
  border-radius: 2px;
  background: var(--reachl-glint);
  transition-property: background-color, box-shadow;
  transition-duration: 240ms;
  transition-timing-function: ease-out;
}

.reachl[data-armed] .reachl-glint {
  background: var(--reachl-hot);
  box-shadow: 0 0 6px 1px var(--reachl-glow);
}

/* Edge buttons: selected rows out of view. */
.reachl-edge {
  position: absolute;
  left: 50%;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid transparent;
  background: var(--reachl-pill);
  box-shadow: var(--reachl-pill-edge);
  color: var(--reachl-pill-fg);
  font: inherit;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  translate: -50% 0;
  transition-property: opacity, translate, color, box-shadow, scale;
  transition-duration: 200ms, 200ms, 200ms, 200ms, 150ms;
  transition-timing-function: var(--reachl-ease), var(--reachl-ease), ease-out, ease-out, ease-out;
  touch-action: manipulation;
}

.reachl-edge::before {
  content: "";
  position: absolute;
  inset: -8px -4px;
}

.reachl-edge[data-side="top"] {
  top: 8px;
}

.reachl-edge[data-side="bottom"] {
  bottom: 8px;
}

@media (prefers-reduced-motion: no-preference) {
  .reachl-edge[data-side="top"] {
    translate: -50% -4px;
  }
  .reachl-edge[data-side="bottom"] {
    translate: -50% 4px;
  }
}

.reachl-edge[data-show] {
  opacity: 1;
  pointer-events: auto;
  translate: -50% 0;
}

.reachl[data-armed] .reachl-edge[data-show] {
  color: var(--reachl-pill-lit-fg);
  box-shadow:
    0 0 0 1px var(--reachl-hot),
    0 0 16px var(--reachl-glow),
    0 4px 12px rgba(0, 0, 0, 0.3);
}

.reachl-edge:active {
  scale: 0.96;
}

/* The action. */
.reachl-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 104px;
  height: 40px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid transparent;
  background: var(--reachl-btn);
  box-shadow: var(--reachl-btn-edge);
  color: var(--reachl-btn-fg);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition-property: scale, background-color, color, box-shadow;
  transition-duration: 150ms;
  transition-timing-function: ease-out;
  touch-action: manipulation;
}

.reachl-btn::before {
  content: "";
  position: absolute;
  inset: -2px;
}

@media (hover: hover) {
  .reachl-btn:not(:disabled):not([data-armed]):hover {
    background: var(--reachl-btn-hover);
  }
}

.reachl-btn[data-armed] {
  background: var(--reachl-armed);
  color: var(--reachl-armed-fg);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.18),
    0 0 0 1px var(--reachl-armed-edge),
    0 0 20px var(--reachl-glow);
}

.reachl-btn:not(:disabled):active {
  scale: 0.96;
}

.reachl-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.reachl-btn[aria-busy="true"] {
  cursor: progress;
}

.reachl-btn:focus-visible,
.reachl-edge:focus-visible {
  outline: 2px solid var(--reachl-hot);
  outline-offset: 2px;
}

.reachl-btn-label {
  position: relative;
}

.reachl-btn-count {
  opacity: 0.6;
}

/* Rows land: the button's edge catches the light once. */
.reachl-catch {
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  opacity: 0;
  pointer-events: none;
  box-shadow:
    inset 0 0 0 1px var(--reachl-hot),
    0 0 24px 2px var(--reachl-glow);
}

.reachl-catch[data-on] {
  animation: reachl-catch 700ms ease-out both;
}

@keyframes reachl-catch {
  0% {
    opacity: 0;
  }
  40% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}

.reachl-sr {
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
  .reachl[data-armed] .reachl-mark {
    transition-delay: 0ms;
  }
}

@media (forced-colors: active) {
  .reachl-mark {
    background: none;
    box-shadow: none;
    outline: 2px solid Highlight;
    outline-offset: -2px;
  }
  .reachl-mark::before,
  .reachl-rail,
  .reachl-catch {
    display: none;
  }
  .reachl-btn,
  .reachl-edge {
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
