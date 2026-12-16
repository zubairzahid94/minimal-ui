# sync-switch: design spec

Date: 2026-12-16

## Background

Picked by the owner from proposal round 2026-W51 (reply: "implement sync
switch and pr"), prototype `sites/gallery/src/proposals/2026-W51/sync-switch/`.
No changes were requested.

A switch in a settings page almost always writes to a server. Apps either
flip it and hope (optimistic, and the value silently snaps back on failure),
or disable it with a spinner until the request returns. Sync switch flips at
once and shows the round trip on the control itself: light runs along the
track behind the thumb while the request is out, catches the thumb and
latches when it is confirmed, and drains back as the thumb springs home when
it fails.

Gap analysis against the ledger and the field:

- **Ledger.** Not a rejected idea. It follows the taste log's "what lands":
  a real product state (a save in flight) made visible with light, on a
  control people already use. It is not a new control (a 2026-W50 lesson):
  it is a native switch with `role="switch"`, and it is not a skeuomorphic
  instrument. It avoids "animated borders and beams": the light is a fill
  inside the track whose position is the request's state, not a loop.
- **Libraries.dev.** Border beam and Thinking orbs cover waits on inputs and
  agents. Nothing covers a control's own round trip, or a rollback.
- **Kits.** shadcn/ui, Origin UI and Magic UI switches animate the thumb
  only and have no pending or failed state. React's `useOptimistic` gives
  the state with no UI. Optimistic toggles exist only as tutorials.

## Goals

- One job: a switch that shows whether its change has been saved.
- Good default with one prop: `onCheckedChange` returns a promise, and the
  switch handles optimistic display, pending light, latch and rollback.
- Light and dark surfaces, reduced motion, forced colours, keyboard, touch
  and screen readers handled by default.
- Same package shape and pipeline as `hold-to-confirm`.

## Non-goals (v1)

- No built-in label, description or status text. The app renders its row;
  `onStatusChange` gives it what it needs for a readout and a Retry.
- No drag on the thumb. Tap, click, Space and Enter toggle.
- No form integration (hidden input). The switch saves itself.
- No request queueing or retry policy. The latest toggle wins.

## Package: `sync-switch`

### Component

Named export `SyncSwitch`, plus the `SyncSwitchProps`, `SyncStatus` and
`SyncPhase` types.

```tsx
<SyncSwitch
  label="Login alerts"
  checked={settings.loginAlerts}
  onCheckedChange={(next) => api.updateSettings({ loginAlerts: next })}
/>
```

### Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `checked` | `boolean` | | The saved value. Optional; without it the switch tracks its own saved value from `defaultChecked` |
| `defaultChecked` | `boolean` | `false` | Starting saved value when `checked` is not given |
| `onCheckedChange` | `(next: boolean) => void \| Promise<unknown>` | | Save the change. Resolve: saved. Reject or throw: rolled back. A non-promise counts as saved at once |
| `onStatusChange` | `(status: SyncStatus) => void` | | Every phase change, for a readout or a Retry |
| `label` | `string` | | Accessible name (`aria-label`) and the name in announcements. Use `aria-labelledby` instead to point at a visible label |
| `size` | `'sm' \| 'md'` | `'md'` | `md` 52 x 32, `sm` 40 x 24 |
| `theme` | `'dark' \| 'light'` | `'dark'` | Tunes colours for the surface underneath |
| `hue` | `number` | `220` | OKLCH hue of the light |
| `announce` | `boolean` | `true` | Polite live region for saving, saved and failed |
| `disabled`, `className`, `style`, any `button` attribute | | | Forwarded to the `<button>`; the ref too |

`SyncStatus`: `{ phase: 'idle' | 'pending' | 'saved' | 'failed', value,
startedAt?, duration?, error?, retry? }`. `retry()` is present on `failed`
and sends the same change again.

### Interaction and visual mechanics

- **Optimistic flip.** The thumb moves on press (320ms on
  `cubic-bezier(0.2, 0, 0, 1)`, the no-library spring stand-in) and
  `aria-checked` follows it, so the control answers instantly.
- **The light is the request.** While the promise is pending, the fill's
  edge travels from where it was toward the thumb's trailing side on an
  exponential, `1 - e^(-t / 420ms)`, driven by `requestAnimationFrame`. It
  slows as it approaches and never reaches the thumb on its own: only the
  answer closes the gap. A bright meniscus rides the edge. A slow request
  reads as light waiting just behind the thumb.
- **Saved.** The edge runs the rest of the way (260ms ease-out
  `cubic-bezier(0.23, 1, 0.32, 1)`) and the thumb latches: one 600ms ring
  bloom, and a soft settled glow under the track while on.
- **Failed.** The thumb springs back to the saved side, the light returns
  to match it, and the track flashes red once (700ms).
- **Interruptions.** Toggling again while a save is out starts a new
  request from the light's current position. Only the latest request drives
  the display; an older one that resolves still updates the saved value, so
  a later rollback returns to what the server last confirmed.
- **Frequency.** Settings toggles are occasional, so the latch and flash
  are allowed; nothing loops while idle. Fast saves simply latch quickly.
- **Styles** are one stylesheet injected once on first mount (no CSS
  import, nothing at import time, so `sideEffects: false` holds), selectors
  prefixed `syncsw-`. Geometry: track radius = half its height, thumb inset
  3px, thumb radius = track radius minus 3 (concentric).

### Accessibility

- A native `<button role="switch">` with `aria-checked` (the shown value)
  and `aria-busy` while a save is out. Space and Enter toggle (APG switch).
- A 44px-tall hit area on `md` through a pseudo-element; press scales to
  `0.96`.
- Polite `role="status"` region, rendered empty first: "Login alerts:
  saving", "saved, on", "couldn't save, turned back off". Off with
  `announce={false}` when the page announces its own.
- Status never relies on the light alone: thumb position, `aria-checked`,
  the dimmed thumb while pending and the app's readout carry it.
- `prefers-reduced-motion: reduce`: no travel, latch or meniscus; the
  thumb moves instantly, the fill sits at its final place at 40% opacity
  until confirmed, and the failure is an opacity fade.
- `forced-colors: active`: light layers hide, the track draws in
  `CanvasText` and the on state in `Highlight`.
- Visible `:focus-visible` ring, 2px, offset 2px.

## Repo structure

```
packages/sync-switch/
  src/index.ts, src/SyncSwitch.tsx, src/useSyncRequest.ts,
  src/usePrefersReducedMotion.ts, src/styles.ts
  dev/ (App, index.html, main, vite.config)
  package.json, tsconfig.json, README.md, LICENSE
sites/gallery/src/components/sync-switch/
```

## Build and publish pipeline

Same as `hold-to-confirm`: tsup to ESM, CJS and `.d.ts`; `react` and
`react-dom` `>=18` as peers; no `dependencies`. The name `sync-switch` is
free on npm, as are `syncswitch` and the other punctuation variants npm's
similarity check compares. Starts at `0.1.0`; merging the PR to main
publishes it through `.github/workflows/publish.yml`.

## Demo page

`/sync-switch` in the gallery: hero, live example (a notifications card
with a mono readout per row, slow-network and fail-next toggles), an
in-context example (feature flags on a light admin card, `size="sm"`),
install, usage, playground (theme, size, hue, network outcome; the code
sample regenerates).

## Testing

- `tsc --noEmit` and the three "Done means" commands.
- Manual in Playwright, phone and desktop: toggle and confirm, toggle and
  fail, toggle twice while pending, Retry, keyboard Space and Enter, light
  theme, reduced motion, live region text, no console errors.
