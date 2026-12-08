// The component's stylesheet, injected once on first mount (never at import
// time, so `sideEffects: false` stays true). Colours that change with the
// length arrive as custom properties on the root: --lgw-h (hue), --lgw-c
// (chroma), --lgw-l (lightness), --lgw-a (line alpha), --lgw-bloom.

const STYLE_ID = 'limit-glow-styles'

const CSS = `
.lgw {
  --lgw-ease: cubic-bezier(0.23, 1, 0.32, 1);
  position: relative;
  -webkit-tap-highlight-color: transparent;
}

.lgw[data-theme="dark"] {
  --lgw-surface: linear-gradient(180deg, #161616, #111111);
  --lgw-edge: rgba(255, 255, 255, 0.07);
  --lgw-edge-focus: rgba(255, 255, 255, 0.4);
  --lgw-text: rgba(255, 255, 255, 0.92);
  --lgw-placeholder: rgba(255, 255, 255, 0.32);
  --lgw-caret: oklch(0.85 0.1 250);
  --lgw-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 1px 2px rgba(0, 0, 0, 0.5), 0 12px 32px -8px rgba(0, 0, 0, 0.6);
  --lgw-red: oklch(0.68 0.21 25);
  --lgw-red-text: oklch(0.78 0.16 25);
}

.lgw[data-theme="light"] {
  --lgw-surface: linear-gradient(180deg, #ffffff, #fbfbfb);
  --lgw-edge: rgba(0, 0, 0, 0.1);
  --lgw-edge-focus: rgba(0, 0, 0, 0.45);
  --lgw-text: rgba(0, 0, 0, 0.88);
  --lgw-placeholder: rgba(0, 0, 0, 0.4);
  --lgw-caret: oklch(0.55 0.18 255);
  --lgw-shadow: 0 1px 2px rgba(0, 0, 0, 0.06), 0 8px 24px -8px rgba(0, 0, 0, 0.12);
  --lgw-red: oklch(0.6 0.22 25);
  --lgw-red-text: oklch(0.5 0.2 25);
}

.lgw-frame {
  position: relative;
  border-radius: var(--lgw-radius);
  background: var(--lgw-surface);
  box-shadow: inset 0 0 0 1px var(--lgw-edge), var(--lgw-shadow);
  transition: box-shadow 300ms ease-out;
}

.lgw-frame:focus-within {
  outline: 2px solid var(--lgw-edge-focus);
  outline-offset: 3px;
}

/* Past the limit the light leaves the border as a red halo. */
.lgw[data-over] .lgw-frame {
  box-shadow:
    inset 0 0 0 1px color-mix(in oklch, var(--lgw-red) 55%, transparent),
    0 0 0 1px color-mix(in oklch, var(--lgw-red) 15%, transparent),
    0 0 32px -4px color-mix(in oklch, var(--lgw-red) 45%, transparent),
    var(--lgw-shadow);
}

.lgw-light {
  position: absolute;
  inset: 0;
  overflow: visible;
  pointer-events: none;
}

.lgw-light path {
  fill: none;
  stroke-linecap: round;
}

.lgw-line path {
  stroke: oklch(var(--lgw-l) var(--lgw-c) var(--lgw-h) / var(--lgw-a));
  stroke-width: 1.5;
}

.lgw-bloom {
  opacity: var(--lgw-bloom);
  filter: blur(6px);
}

.lgw-bloom path {
  stroke: oklch(0.72 calc(var(--lgw-c) + 0.03) var(--lgw-h));
  stroke-width: 5;
}

.lgw-tips circle {
  fill: oklch(0.97 calc(var(--lgw-c) * 0.5) var(--lgw-h));
  opacity: calc(0.4 + var(--lgw-a) * 0.6);
  filter: drop-shadow(0 0 3px oklch(0.8 calc(var(--lgw-c) + 0.05) var(--lgw-h)));
}

/* The textarea's own text is transparent: the mirror behind it draws the
   text, so the part past the limit can be coloured and lifted out. Same grid
   cell, same metrics, so the textarea grows with its content. */
.lgw-field {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  padding: var(--lgw-pad-y) var(--lgw-pad-x);
}

/* overflow-wrap: anywhere on both, so a long unbroken run (a URL, a key
   held down) wraps at the same place in the mirror and the textarea and
   never widens the field. */
.lgw-mirror,
.lgw-input {
  grid-area: 1 / 1;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  font: inherit;
  letter-spacing: inherit;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: normal;
  min-height: var(--lgw-min-height);
}

.lgw-mirror {
  color: var(--lgw-text);
  pointer-events: none;
}

.lgw-input {
  resize: none;
  overflow: hidden;
  background: transparent;
  color: transparent;
  caret-color: var(--lgw-caret);
  outline: none;
  -webkit-text-fill-color: transparent;
}

.lgw-input::placeholder {
  color: var(--lgw-placeholder);
  -webkit-text-fill-color: var(--lgw-placeholder);
}

.lgw-input::selection {
  background: color-mix(in oklch, var(--lgw-caret) 35%, transparent);
}

/* The text past the limit has left the field: inside, only a faint trace
   stays where it was, so the caret still has a place to sit. The readable
   copy is outside, under the bottom edge. */
.lgw-ghost {
  color: color-mix(in oklch, var(--lgw-red-text) 16%, transparent);
}

/* With spill off, the overflow stays in place, in red with an underline. */
.lgw[data-spill="off"] .lgw-ghost {
  color: var(--lgw-red-text);
  background: color-mix(in oklch, var(--lgw-red) 18%, transparent);
  border-radius: 3px;
  text-decoration: underline wavy color-mix(in oklch, var(--lgw-red) 70%, transparent);
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
}

/* Spill: the overflow continues outside the field, under its bottom edge,
   as if it ran out of the box. Height opens with grid rows. */
.lgw-spill {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 420ms var(--lgw-ease);
}

.lgw[data-over] .lgw-spill {
  grid-template-rows: 1fr;
}

.lgw-spill-clip {
  position: relative;
  overflow: hidden;
  min-height: 0;
}

/* Light bleeding down from the breach in the bottom edge. */
.lgw-spill-bleed {
  position: absolute;
  left: 50%;
  top: 0;
  width: 70%;
  height: 100%;
  translate: -50% 0;
  background: radial-gradient(60% 100% at 50% 0%, color-mix(in oklch, var(--lgw-red) 32%, transparent), transparent 70%);
  pointer-events: none;
}

.lgw-spill-text {
  position: relative;
  margin: 0;
  padding: 10px var(--lgw-pad-x) 4px;
  font: inherit;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-height: calc(3lh + 14px);
  overflow: hidden;
  color: var(--lgw-red-text);
  text-shadow: 0 0 12px color-mix(in oklch, var(--lgw-red) 55%, transparent);
  -webkit-mask-image: linear-gradient(180deg, #000 calc(100% - 1.2em), transparent);
  mask-image: linear-gradient(180deg, #000 calc(100% - 1.2em), transparent);
}

.lgw-spill-text span {
  display: inline;
}

.lgw-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (prefers-reduced-motion: no-preference) {
  /* Each spilled line slides out from under the bottom edge. */
  .lgw-spill-text {
    transition: translate 420ms var(--lgw-ease), opacity 300ms ease-out;
  }

  .lgw:not([data-over]) .lgw-spill-text {
    translate: 0 -100%;
    opacity: 0;
  }

  /* Each new character drops in from the edge above it. */
  .lgw-spill-text span.lgw-new {
    animation: lgw-drop 360ms var(--lgw-ease);
  }
}

@media (prefers-reduced-motion: reduce) {
  .lgw-spill {
    transition: none;
  }

  .lgw-spill-text {
    transition: opacity 200ms ease-out;
  }

  .lgw:not([data-over]) .lgw-spill-text {
    opacity: 0;
  }
}

@keyframes lgw-drop {
  from {
    translate: 0 -0.9em;
    opacity: 0;
    filter: blur(2px);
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
