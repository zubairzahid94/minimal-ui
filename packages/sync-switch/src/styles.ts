// The component's stylesheet, injected once on first mount (never at import
// time, so `sideEffects: false` stays true). Geometry and the light's edge
// arrive as custom properties on the button: --syncsw-w, --syncsw-h,
// --syncsw-thumb, --syncsw-travel, --syncsw-edge (px) and --syncsw-hue.
//
// Values: thumb inset 3px, track radius h/2, thumb radius h/2 - 3 (concentric);
// thumb travel 320ms on cubic-bezier(0.2, 0, 0, 1); light settles 260ms on
// cubic-bezier(0.23, 1, 0.32, 1); latch 600ms; failure flash 700ms;
// press 0.96 over 150ms.

const STYLE_ID = 'sync-switch-styles'

const CSS = `
.syncsw {
  --syncsw-ease: cubic-bezier(0.23, 1, 0.32, 1);
  --syncsw-spring: cubic-bezier(0.2, 0, 0, 1);
  position: relative;
  flex-shrink: 0;
  display: inline-block;
  vertical-align: middle;
  width: var(--syncsw-w);
  height: var(--syncsw-h);
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: calc(var(--syncsw-h) / 2);
  background: transparent;
  cursor: pointer;
  isolation: isolate;
  -webkit-tap-highlight-color: transparent;
  transition: scale 150ms ease-out;
}

.syncsw[data-theme="dark"] {
  --syncsw-groove: #222222;
  --syncsw-groove-edge: inset 0 0 0 1px rgba(255, 255, 255, 0.08), inset 0 1px 2px rgba(0, 0, 0, 0.5);
  --syncsw-from: oklch(0.62 0.14 calc(var(--syncsw-hue) + 15));
  --syncsw-to: oklch(0.78 0.13 var(--syncsw-hue));
  --syncsw-meniscus: oklch(0.96 0.06 calc(var(--syncsw-hue) - 10) / 0.95);
  --syncsw-thumb-bg: linear-gradient(180deg, #f4f4f4, #d6d6d6);
  --syncsw-thumb-wait: linear-gradient(180deg, #d4d4d4, #b4b4b4);
  --syncsw-thumb-shadow: inset 0 1px 0 #ffffff, 0 1px 2px rgba(0, 0, 0, 0.45), 0 3px 8px rgba(0, 0, 0, 0.3);
  --syncsw-bloom: 0.28;
  --syncsw-ring: oklch(0.8 0.12 250);
  --syncsw-red: oklch(0.68 0.2 25);
}

.syncsw[data-theme="light"] {
  --syncsw-groove: #e4e4e4;
  --syncsw-groove-edge: inset 0 0 0 1px rgba(0, 0, 0, 0.08), inset 0 1px 2px rgba(0, 0, 0, 0.12);
  --syncsw-from: oklch(0.58 0.16 calc(var(--syncsw-hue) + 15));
  --syncsw-to: oklch(0.66 0.15 var(--syncsw-hue));
  --syncsw-meniscus: oklch(0.97 0.04 calc(var(--syncsw-hue) - 10) / 0.95);
  --syncsw-thumb-bg: linear-gradient(180deg, #ffffff, #f6f6f6);
  --syncsw-thumb-wait: linear-gradient(180deg, #f0f0f0, #e2e2e2);
  --syncsw-thumb-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.18), 0 3px 8px rgba(0, 0, 0, 0.12);
  --syncsw-bloom: 0.18;
  --syncsw-ring: oklch(0.52 0.16 250);
  --syncsw-red: oklch(0.6 0.21 25);
}

/* 44px-tall hit area without growing the visible track. */
.syncsw::before {
  content: "";
  position: absolute;
  inset: calc((var(--syncsw-h) - 44px) / 2) -4px;
}

.syncsw:not(:disabled):active {
  scale: 0.96;
}

.syncsw:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.syncsw:focus-visible {
  outline: 2px solid var(--syncsw-ring);
  outline-offset: 2px;
}

.syncsw-track {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
  background: var(--syncsw-groove);
  box-shadow: var(--syncsw-groove-edge);
}

/* The light. Its right edge is --syncsw-edge: rAF drives it while the save
   is out, and a transition takes over once the answer arrives. */
.syncsw-fill {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--syncsw-from), var(--syncsw-to));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
  clip-path: inset(0 calc(100% - var(--syncsw-edge)) 0 0);
}

/* The bright meniscus riding the light's edge while it waits. */
.syncsw-edge {
  position: absolute;
  top: 0;
  bottom: 0;
  left: -10px;
  width: 16px;
  background: radial-gradient(closest-side, var(--syncsw-meniscus), transparent);
  transform: translateX(var(--syncsw-edge));
  opacity: 0;
  transition: opacity 200ms ease-out;
  pointer-events: none;
}

.syncsw[data-phase="pending"] .syncsw-edge {
  opacity: 1;
}

.syncsw[data-settling] .syncsw-fill {
  transition: clip-path 260ms var(--syncsw-ease), opacity 200ms ease-out;
}

.syncsw[data-settling] .syncsw-edge {
  transition: transform 260ms var(--syncsw-ease), opacity 300ms ease-out;
}

.syncsw-thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: var(--syncsw-thumb);
  height: var(--syncsw-thumb);
  border-radius: calc(var(--syncsw-h) / 2 - 3px);
  background: var(--syncsw-thumb-bg);
  box-shadow: var(--syncsw-thumb-shadow);
  transition: transform 320ms var(--syncsw-spring);
}

.syncsw[data-on] .syncsw-thumb {
  transform: translateX(var(--syncsw-travel));
}

/* While a save is out the thumb is unlatched: a little dimmer. */
.syncsw[data-phase="pending"] .syncsw-thumb {
  background: var(--syncsw-thumb-wait);
}

/* Settled glow under a confirmed-on track. */
.syncsw::after {
  content: "";
  position: absolute;
  inset: 2px;
  z-index: -1;
  border-radius: inherit;
  background: var(--syncsw-to);
  filter: blur(10px);
  opacity: 0;
  transition: opacity 400ms ease-out;
  pointer-events: none;
}

.syncsw[data-on]:not([data-phase="pending"]):not(:disabled)::after {
  opacity: var(--syncsw-bloom);
}

.syncsw-latch,
.syncsw-flash {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  opacity: 0;
  pointer-events: none;
}

.syncsw-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (prefers-reduced-motion: no-preference) {
  .syncsw-latch {
    animation: syncsw-latch 600ms var(--syncsw-ease);
  }

  .syncsw-flash {
    animation: syncsw-flash 700ms ease-out;
  }
}

@media (prefers-reduced-motion: reduce) {
  .syncsw-thumb,
  .syncsw[data-settling] .syncsw-fill,
  .syncsw[data-settling] .syncsw-edge {
    transition: none;
  }

  .syncsw-edge {
    display: none;
  }

  /* No travel: the light waits in place at 40% until confirmed. */
  .syncsw[data-phase="pending"] .syncsw-fill {
    opacity: 0.4;
    transition: opacity 200ms ease-out;
  }

  .syncsw-flash {
    animation: syncsw-fade 700ms ease-out;
  }
}

@media (forced-colors: active) {
  .syncsw-track {
    border: 1px solid CanvasText;
  }

  .syncsw-fill {
    background: Highlight;
    box-shadow: none;
  }

  .syncsw-edge,
  .syncsw::after,
  .syncsw-latch,
  .syncsw-flash {
    display: none;
  }

  .syncsw-thumb {
    background: CanvasText;
    forced-color-adjust: none;
  }
}

@keyframes syncsw-latch {
  0% {
    opacity: 1;
    box-shadow: 0 0 0 0 oklch(0.9 0.1 var(--syncsw-hue) / 0.9), 0 0 16px oklch(0.85 0.13 var(--syncsw-hue));
  }
  100% {
    opacity: 1;
    box-shadow: 0 0 0 8px oklch(0.9 0.1 var(--syncsw-hue) / 0), 0 0 16px oklch(0.85 0.13 var(--syncsw-hue) / 0);
  }
}

@keyframes syncsw-flash {
  0% {
    opacity: 1;
    background: var(--syncsw-red);
    box-shadow: 0 0 18px var(--syncsw-red);
  }
  100% {
    opacity: 0;
  }
}

@keyframes syncsw-fade {
  0% {
    opacity: 0.8;
    background: var(--syncsw-red);
  }
  100% {
    opacity: 0;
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
