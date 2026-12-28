// The component's stylesheet, injected once on first mount (never at import
// time, so `sideEffects: false` stays true). The light's hue arrives as
// --filterl-hue on the root.
//
// Values: chips 36px pills with a 44px hit area (4px pseudo-element above
// and below, inside an 8px row gap); badge 24px; press 0.96 over 150ms;
// bead 8px core, two-layer bloom; hairline rgba(255, 255, 255, 0.08).

const STYLE_ID = 'filter-light-styles'

const CSS = `
.filterl {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  -webkit-tap-highlight-color: transparent;
}

.filterl[data-theme="dark"] {
  --filterl-chip: rgba(255, 255, 255, 0.04);
  --filterl-chip-hover: rgba(255, 255, 255, 0.07);
  --filterl-chip-edge: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 0 0 1px rgba(255, 255, 255, 0.08);
  --filterl-chip-fg: rgba(255, 255, 255, 0.72);
  --filterl-chip-on: oklch(0.32 0.06 var(--filterl-hue) / 0.6);
  --filterl-chip-on-edge: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 0 0 1px oklch(0.8 0.12 var(--filterl-hue) / 0.5);
  --filterl-chip-on-fg: rgba(255, 255, 255, 0.95);
  --filterl-dot: rgba(255, 255, 255, 0.25);
  --filterl-badge: rgba(255, 255, 255, 0.06);
  --filterl-badge-fg: rgba(255, 255, 255, 0.55);
  --filterl-light: oklch(0.82 0.11 var(--filterl-hue));
  --filterl-core: oklch(0.97 0.04 var(--filterl-hue));
  --filterl-glow: oklch(0.7 0.15 var(--filterl-hue));
  --filterl-badge-on-fg: oklch(0.95 0.05 var(--filterl-hue));
  --filterl-ring: oklch(0.82 0.11 var(--filterl-hue));
  --filterl-empty: rgba(255, 255, 255, 0.5);
}

.filterl[data-theme="light"] {
  --filterl-chip: #ffffff;
  --filterl-chip-hover: #f6f6f6;
  --filterl-chip-edge: 0 0 0 1px rgba(0, 0, 0, 0.08), 0 1px 2px -1px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04);
  --filterl-chip-fg: rgba(0, 0, 0, 0.72);
  --filterl-chip-on: oklch(0.95 0.03 var(--filterl-hue));
  --filterl-chip-on-edge: 0 0 0 1px oklch(0.6 0.13 var(--filterl-hue) / 0.55), 0 1px 2px -1px rgba(0, 0, 0, 0.08);
  --filterl-chip-on-fg: oklch(0.3 0.08 var(--filterl-hue));
  --filterl-dot: rgba(0, 0, 0, 0.22);
  --filterl-badge: rgba(0, 0, 0, 0.05);
  --filterl-badge-fg: rgba(0, 0, 0, 0.6);
  --filterl-light: oklch(0.58 0.15 var(--filterl-hue));
  --filterl-core: oklch(0.99 0.02 var(--filterl-hue));
  --filterl-glow: oklch(0.66 0.17 var(--filterl-hue));
  --filterl-badge-on-fg: oklch(0.38 0.12 var(--filterl-hue));
  --filterl-ring: oklch(0.52 0.15 var(--filterl-hue));
  --filterl-empty: rgba(0, 0, 0, 0.55);
}

.filterl-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filterl-chip {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 6px 0 12px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: var(--filterl-chip);
  box-shadow: var(--filterl-chip-edge);
  color: var(--filterl-chip-fg);
  font: inherit;
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
  transition-property: scale, background-color, color, box-shadow;
  transition-duration: 150ms;
  transition-timing-function: ease-out;
  touch-action: manipulation;
}

.filterl-chip::before {
  content: "";
  position: absolute;
  inset: -4px 0;
}

@media (hover: hover) {
  .filterl-chip:not([data-on]):hover {
    background: var(--filterl-chip-hover);
  }
}

.filterl-chip:active {
  scale: 0.96;
}

.filterl-chip:focus-visible {
  outline: 2px solid var(--filterl-ring);
  outline-offset: 2px;
}

.filterl-chip[data-on] {
  background: var(--filterl-chip-on);
  box-shadow: var(--filterl-chip-on-edge);
  color: var(--filterl-chip-on-fg);
}

.filterl-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--filterl-dot);
  transition-property: background-color, box-shadow;
  transition-duration: 200ms;
  transition-timing-function: ease-out;
}

.filterl-chip[data-on] .filterl-dot {
  background: var(--filterl-light);
  box-shadow: 0 0 8px 1px color-mix(in oklch, var(--filterl-glow) 55%, transparent);
}

/* The badge is the chip's pocket: lit while it holds rows. */
.filterl-n {
  display: grid;
  place-items: center;
  min-width: 24px;
  height: 24px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--filterl-badge);
  color: var(--filterl-badge-fg);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  transition-property: background-color, color, box-shadow;
  transition-duration: 200ms;
  transition-timing-function: ease-out;
}

.filterl-chip[data-on] .filterl-n {
  background: color-mix(in oklch, var(--filterl-light) 20%, transparent);
  color: var(--filterl-badge-on-fg);
  box-shadow:
    inset 0 0 0 1px color-mix(in oklch, var(--filterl-light) 50%, transparent),
    0 0 12px color-mix(in oklch, var(--filterl-glow) 40%, transparent);
}

.filterl-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.filterl-row {
  overflow: hidden;
}

.filterl-empty {
  padding: 32px 0;
  text-align: center;
  font-size: 13px;
  color: var(--filterl-empty);
}

/* A bead: a hot core in a soft bloom. Placed by its animation. */
.filterl-bead {
  position: absolute;
  left: -4px;
  top: -4px;
  z-index: 5;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--filterl-core);
  box-shadow:
    0 0 6px 2px color-mix(in oklch, var(--filterl-light) 90%, transparent),
    0 0 18px 6px color-mix(in oklch, var(--filterl-glow) 45%, transparent);
  pointer-events: none;
}

.filterl-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

@media (forced-colors: active) {
  .filterl-bead {
    display: none;
  }
  .filterl-chip {
    border-color: ButtonText;
  }
  .filterl-chip[data-on] {
    border-color: Highlight;
    outline: 1px solid Highlight;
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
