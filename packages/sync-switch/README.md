# sync-switch

A React switch that shows its save request. It flips the moment you tap,
then light runs along the track behind the thumb while the change saves.
When the server confirms, the light catches the thumb and latches; when the
save fails, the light drains back and the thumb springs home with a red
flash. Built for settings, feature flags and anything else where a toggle
writes to a server.

## Installation

```bash
npm install sync-switch
```

## Usage

Return a promise from `onCheckedChange`. Resolve it and the switch latches;
reject it (or throw) and the switch rolls back.

```tsx
import { SyncSwitch } from 'sync-switch'

function LoginAlerts({ settings }: { settings: Settings }) {
  return (
    <SyncSwitch
      label="Login alerts"
      checked={settings.loginAlerts}
      onCheckedChange={(next) => api.updateSettings({ loginAlerts: next })}
    />
  )
}
```

`checked` is the saved value. The switch shows the new value while the save
is out and goes back to `checked` if it fails. Without `checked`, it keeps
its own saved value, starting at `defaultChecked`.

A readout and a Retry, from `onStatusChange`:

```tsx
import { SyncSwitch, type SyncStatus } from 'sync-switch'

const [status, setStatus] = useState<SyncStatus | null>(null)

<label id="alerts-label">Login alerts</label>
<SyncSwitch aria-labelledby="alerts-label" checked={on} onCheckedChange={save} onStatusChange={setStatus} />

{status?.phase === 'pending' && <span>Saving</span>}
{status?.phase === 'saved' && <span>Saved in {Math.round(status.duration!)}ms</span>}
{status?.phase === 'failed' && (
  <span>
    Couldn’t save <button onClick={status.retry}>Retry</button>
  </span>
)}
```

On a light surface, smaller:

```tsx
<SyncSwitch label="Beta features" theme="light" size="sm" onCheckedChange={save} />
```

The package entry is marked `'use client'`, so a Next.js Server Component
can render `SyncSwitch` and pass it a Server Action as `onCheckedChange`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` | `boolean` | | The saved value. Optional |
| `defaultChecked` | `boolean` | `false` | Starting saved value when `checked` is not given |
| `onCheckedChange` | `(next: boolean) => void \| Promise<unknown>` | | Save the change. Resolve: saved. Reject or throw: rolled back. Anything else counts as saved at once |
| `onStatusChange` | `(status: SyncStatus) => void` | | Every phase change, for a readout or a Retry |
| `label` | `string` | | Accessible name, also used in announcements. Or pass `aria-labelledby` |
| `size` | `'sm' \| 'md'` | `'md'` | `md` is 52 x 32, `sm` is 40 x 24 |
| `theme` | `'dark' \| 'light'` | `'dark'` | Tunes colours for the surface underneath |
| `hue` | `number` | `220` | OKLCH hue of the light |
| `announce` | `boolean` | `true` | Announce saving, saved and failed in a polite live region |
| `disabled`, `className`, `style` | | | Applied to the `<button>`, along with any other `button` attribute and the ref |

`SyncStatus`:

| Field | Type | Description |
|---|---|---|
| `phase` | `'idle' \| 'pending' \| 'saved' \| 'failed'` | Where the latest change is. `saved` lasts 2 seconds, then `idle` |
| `value` | `boolean` | The value the switch shows |
| `startedAt` | `number` | `performance.now()` when the save started |
| `duration` | `number` | How long the save took, in ms, once it settled |
| `error` | `unknown` | What the save rejected with, on `failed` |
| `retry` | `() => void` | On `failed`: send the same change again |

Toggling again while a save is out starts a new one; the latest toggle
drives the switch. An older save that still succeeds updates the saved
value, so a later rollback returns to what the server confirmed last.

## Accessibility

- A native `<button role="switch">` with `aria-checked`, and `aria-busy`
  while a save is out. Space and Enter toggle it; touch and mouse tap it.
- Give it a name with `label` or `aria-labelledby`.
- A polite live region announces "saving", "saved, on" and "couldn't save,
  turned back off". Turn it off with `announce={false}` if your page already
  announces these.
- The state never depends on the light alone: the thumb position,
  `aria-checked` and a dimmer thumb while saving carry it too.
- The hit area is 44px tall at both sizes. Press scales to `0.96`.
- Respects `prefers-reduced-motion`: the thumb moves at once, the light
  waits in place at 40% until confirmed, and the failure is a fade.
- In forced-colours mode the light layers hide and the track and thumb use
  system colours.

## License

MIT
