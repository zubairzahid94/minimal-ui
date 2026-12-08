# run-rail

A step list for long runs in React. Light flows down a rail into each
step's lamp as steps finish, so you can tell where an agent run, a deploy or
an import is at a glance. It renders the steps you already have and is
driven by your real run state; it never fakes progress.

## Installation

```bash
npm install @zubairzahid94/run-rail
```

## Usage

```tsx
import { RunRail } from '@zubairzahid94/run-rail'

function AgentRun({ steps }: { steps: Step[] }) {
  return (
    <RunRail
      steps={steps.map((s) => ({
        id: s.id,
        label: s.title,
        status: s.status, // 'queued' | 'running' | 'done' | 'failed' | 'skipped'
        detail: s.status === 'failed' ? s.error : s.progressText,
        time: s.elapsed,
      }))}
    />
  )
}
```

A live elapsed time for the running step, from real timestamps:

```tsx
import { RunRail, useRunTimer } from '@zubairzahid94/run-rail'

// startedAt and endedAt from Date.now(): "2.4s", ticking while running
const time = useRunTimer(step.startedAt, step.endedAt)

// Recorded with performance.now()? Pass the matching clock.
const time = useRunTimer(step.startedAt, step.endedAt, performance.now.bind(performance))
```

The hook returns `undefined` for a running step until the component mounts,
so server and client renders match. Both exports are client code: the
package entry is marked `'use client'`, so a Next.js Server Component can
import `RunRail` directly and pass it plain step data.

On a light surface:

```tsx
<RunRail steps={steps} theme="light" />
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `steps` | `RunStep[]` | required | The run, in order |
| `theme` | `'dark' \| 'light'` | `'dark'` | Tunes colours for the surface underneath |
| `hues` | `[number, number]` | `[285, 165]` | OKLCH hue of the light at the first and last step |
| `label` | `string` | `'Run progress'` | Accessible name of the list |
| `announce` | `boolean` | `true` | Announce step changes in a polite live region |
| `className` / `style` | | | Applied to the root `<div>`, along with any other `div` attribute |

`RunStep`:

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Stable key |
| `label` | `ReactNode` | What the step does |
| `status` | `'queued' \| 'running' \| 'done' \| 'failed' \| 'skipped'` | Where it is |
| `detail` | `ReactNode` | A line under the running or failed step: progress or the error |
| `time` | `ReactNode` | Shown at the end of the row, e.g. elapsed time |
| `announceLabel` | `string` | Plain-text name for announcements when `label` is not a string |

The light reaches the running or failed step, or the last done one. A failed
step turns the light grey and its lamp red.

## Accessibility

- Renders an ordered list with an accessible name. The running step has
  `aria-current="step"`, and every step carries its status as hidden text.
- A polite live region announces a step starting, a failure and the end of
  the run. Turn it off with `announce={false}` if your page already
  announces these.
- Status is never colour alone: lamps show a check or an X, and labels
  change weight.
- Respects `prefers-reduced-motion`: no spinning, breathing or sweeping, and
  the light jumps between steps instead of travelling. A static ring marks
  the running step.
- In forced-colours mode the light layers hide and lamps use system colours.

## License

MIT
