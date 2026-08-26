# hold-to-confirm — design spec

Date: 2026-08-26

## Background

Jakub Antalik's Libraries monorepo (jakubantalik.com,
github.com/Jakubantalik/Libraries) is the explicit inspiration for this project's
shape: single-purpose, real `npm install`-able React components (not
copy-paste-source kits like Magic UI / Aceternity / React Bits), each with its own
tiny demo site (hero → live examples → install → usage → live playground).

Gap analysis: the big free-kit landscape has saturated spotlight/tilt cards, magnetic
buttons, marquees, text scramble, animated borders/beams, gradient backgrounds,
floating docks, number tickers, confetti. A **hold-to-confirm button** (press-and-hold
with a visible fill/ring progress, used for destructive or high-stakes actions) is not
a headline component in any of those kits, and is a genuinely useful, small,
well-scoped first package — good for both the "find a real gap" and "learn the full
npm publish pipeline" goals.

## Goals

- Learn the end-to-end pipeline: build → `npm publish` → simple teaching demo site,
  mirroring Jakub Antalik's process closely (same build tool, same package.json shape).
- Ship something small enough to actually finish, but non-trivial enough to be a real
  gap-fill, not a clone.
- Demo site teaches installation/usage as fast as possible — no marketing copy.

## Non-goals (v1)

- No multi-effect library yet (structure supports adding more packages later via the
  monorepo, but only one ships now).
- No controlled/exposed `confirmed` state machine for consumers — out of scope until a
  real need appears (noted as a possible v2 escape hatch, not built now).
- No unit test suite — this is a small, purely visual/interaction component; manual
  browser verification + `tsc --noEmit` is the bar (matches upstream's own approach).
- No CSS framework dependency (no required Tailwind, no required animation library).

## Package: `hold-to-confirm`

### Component

Default export `HoldButton` (also available as a named export) from the package root.

```tsx
<HoldButton onConfirm={() => deleteItem(id)}>
  Hold to delete
</HoldButton>
```

### Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `onConfirm` | `() => void` | required | Fires once, when the hold completes |
| `duration` | `number` (ms) | `1500` | Time required to hold to confirm |
| `variant` | `'fill' \| 'ring'` | `'fill'` | `fill` = linear sweep across the button (best for text buttons); `ring` = conic-gradient ring (best for icon-only / power-style buttons) |
| `confirmThreshold` | `number` (0–1) | `1` | Fraction of `duration` after which `onConfirm` fires early, for advanced users who want a shorter effective hold than the visual suggests |
| `color` | `string` | sensible default accent | Progress color |
| `disabled` | `boolean` | `false` | |
| `onCancel` | `() => void` | — | Fires on early release/blur/pointer-cancel |
| `onProgress` | `(p: number) => void` | — | Escape hatch: raw 0–1 progress, for consumers driving their own UI |
| `className` / `style` | — | — | Applied to the root element, so consumers can style the button itself without an extra wrapper |

After a successful confirm, the button becomes disabled until the consumer removes/
resets it (e.g. re-renders without the button, or toggles a `key`) — no built-in
"reset" prop in v1; this keeps the state surface minimal and matches how a real
destructive action usually behaves (item is gone, button is gone).

### Interaction & visual mechanics

- State machine: `idle → holding → confirmed`, or `holding → idle` on early
  release/blur/pointer-cancel.
- Pointer handling: a single set of `onPointerDown` / `onPointerUp` /
  `onPointerLeave` / `onPointerCancel` handlers (covers mouse + touch).
- Keyboard: `Space`/`Enter` `keydown` starts the hold, `keyup` before completion
  cancels it — usable without a pointer.
- Timing is compositor-driven, not a JS `requestAnimationFrame` tick: on press, start
  a CSS transition (`transform: scaleX()` for `fill`, a `@property`-animated conic
  gradient for `ring`) with `transition-duration: {duration}ms`; on early release,
  reverse it. `onProgress`, when provided, is sampled via a single `requestAnimationFrame`
  loop that only runs while `holding` (same "sleep when idle" principle as upstream's
  spring engine) — never runs when idle, and stops immediately on release/confirm.
- `variant="fill"`: an absolutely-positioned inset layer, clipped to the button's own
  border-radius (read from computed style, like `border-beam` auto-detecting radius).
- `variant="ring"`: `conic-gradient` mask driven by an animated `--p` custom property
  (`@property --p`), 0→360deg.
- Respects `prefers-reduced-motion`: skips the animated fill and instead uses a short
  fixed delay + opacity fade to indicate progress/confirm.

### Accessibility

- `aria-busy="true"` while `holding`.
- `aria-label` fallback (derived from a plain-text extraction of `children`) is only
  injected if the consumer hasn't provided their own `aria-label` and `children` isn't
  plain text (e.g. icon-only buttons using `variant="ring"`).
- Native `<button>` element under the hood — gets focus, disabled, and keyboard
  semantics for free; the hold handlers layer on top rather than replacing them.

## Repo structure

Monorepo, npm workspaces (mirrors upstream's shape so a second effect can slot in
later without restructuring):

```
minimal-ui/ (repo root)
├── packages/
│   └── hold-to-confirm/
│       ├── src/
│       │   ├── index.ts
│       │   ├── HoldButton.tsx
│       │   └── useHold.ts
│       ├── package.json
│       ├── tsconfig.json
│       ├── README.md
│       └── LICENSE
├── sites/
│   └── hold-to-confirm/        # Vite + React + TS demo site (visual design: separate
│                                # follow-up brainstorm before this is implemented —
│                                # only the functional skeleton is fixed, see below)
├── package.json                 # root, npm workspaces
├── .node-version
└── docs/superpowers/specs/      # this file
```

## Build & publish pipeline

Mirrors upstream's package.json shape and scripts exactly, since one explicit goal is
learning that pipeline first-hand:

- Build: `tsup src/index.ts --format esm,cjs --dts --sourcemap --clean`
- `package.json`: `type: module`, `sideEffects: false`, `main`/`module`/`types` +
  `exports` map for both ESM and CJS, `files: ["dist"]`, `peerDependencies` on
  `react`/`react-dom` `>=18`, MIT `LICENSE`.
- Scripts: `build`, `typecheck` (`tsc --noEmit`), `prepublishOnly` → runs `build`.
- Publish steps: `npm login` (one-time) → fill in `package.json` metadata → `npm run
  build` → `npm publish --access public` → tag + push.

## Demo site (sites/hold-to-confirm)

**Functional skeleton is fixed** (this is a proven, useful pattern worth reusing, not
worth re-inventing): hero → live examples → install command → minimal usage snippet →
live playground (tweak props, preview updates, code block regenerates to match) →
credit footer.

**Visual identity is explicitly not decided here.** The user wants to be inspired by
the upstream sites' *format*, not copy their *look* — colors, typography, layout
details, and any extra creative flourishes are a separate brainstorming pass before
this part gets implemented. Package + publish pipeline can be built and shipped
independently of the site being finished.

Deploy target: Cloudflare Pages, connected to this repo, once the site exists.

## Testing

- `tsc --noEmit` before every build/publish (matches upstream's `typecheck` script).
- Manual verification in-browser: mouse hold-to-completion, early release (mouse and
  touch), keyboard hold (Space/Enter) and early keyup, `disabled` state, both variants,
  `prefers-reduced-motion` fallback, focus/aria-busy via screen reader or devtools
  accessibility tree.
- No automated unit-test framework in v1 — disproportionate for a two-file visual
  component; would be added if the component's logic grows non-trivial branching.
