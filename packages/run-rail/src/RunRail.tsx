import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { RUN_RAIL_CSS } from './styles'

export type RunStepStatus = 'queued' | 'running' | 'done' | 'failed' | 'skipped'

export interface RunStep {
  /** Stable key for the step. */
  id: string
  /** What the step does, e.g. "Search the web". */
  label: ReactNode
  /** Where the step is. Drive it from your real run state. */
  status: RunStepStatus
  /** A live line under the running or failed step, e.g. "4 of 12 sources" or the error. */
  detail?: ReactNode
  /** Shown at the end of the row, e.g. an elapsed time you format yourself. */
  time?: ReactNode
  /** Plain-text name for announcements when `label` is not a string. */
  announceLabel?: string
}

export interface RunRailProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  steps: RunStep[]
  /** Tunes colours for a dark or light surface. */
  theme?: 'dark' | 'light'
  /** OKLCH hues of the light at the first and last step. Default violet to green. */
  hues?: [number, number]
  /** Accessible name of the list. */
  label?: string
  /** Announce step changes in a polite live region. */
  announce?: boolean
}

// useLayoutEffect warns on the server; measuring only matters in the browser.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

const textOf = (step: RunStep, index: number) =>
  step.announceLabel ?? (typeof step.label === 'string' ? step.label : `Step ${index + 1}`)

// `inert` is not in React 18's DOM types; an empty string sets it in React 18
// and 19 alike.
const inert = (on: boolean) => (on ? ({ inert: '' } as Record<string, string>) : {})

const isOpen = (s: RunStepStatus) => s === 'running' || s === 'failed'

/** What changed between two snapshots of the run, as one sentence, or ''. */
function describeChange(before: Map<string, RunStepStatus>, steps: RunStep[]) {
  let next = ''
  steps.forEach((step, i) => {
    if (before.get(step.id) === step.status) return
    if (step.status === 'running') next = `Step ${i + 1} of ${steps.length}: ${textOf(step, i)}`
    if (step.status === 'failed') next = `Failed at step ${i + 1}: ${textOf(step, i)}`
  })
  if (next.startsWith('Failed')) return next
  const ended = steps.length > 0 && steps.every((s) => s.status === 'done' || s.status === 'skipped')
  const changed = steps.some((s) => before.get(s.id) !== s.status)
  if (ended && changed) {
    const done = steps.filter((s) => s.status === 'done').length
    const skipped = steps.length - done
    next = skipped === 0 ? `All ${steps.length} steps done` : `Run finished: ${done} done, ${skipped} skipped`
  }
  return next
}

export const RunRail = forwardRef<HTMLDivElement, RunRailProps>(function RunRail(
  { steps, theme = 'dark', hues = [285, 165], label = 'Run progress', announce = true, className, style, ...rest },
  ref,
) {
  const trackRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const rowRefs = useRef<(HTMLLIElement | null)[]>([])
  const lampRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [centers, setCenters] = useState<number[]>([])
  const [message, setMessage] = useState('')
  const previous = useRef<Map<string, RunStepStatus> | null>(null)
  const frame = useRef(0)

  const count = steps.length
  const hueAt = (i: number) => (count <= 1 ? hues[0] : hues[0] + ((hues[1] - hues[0]) * i) / (count - 1))

  // Lamp centres in the track's own layout coordinates. offsetTop ignores
  // transforms on ancestors and decorations on the root, so the light lands
  // in each lamp even inside a scaled card or a padded, bordered root.
  const measure = () => {
    const list = listRef.current
    if (!list) return
    const next = lampRefs.current.slice(0, count).map((lamp, i) => {
      const row = rowRefs.current[i]
      if (!lamp || !row) return 0
      return list.offsetTop + row.offsetTop + lamp.offsetTop + lamp.offsetHeight / 2
    })
    setCenters((prev) => (prev.length === next.length && prev.every((v, i) => Math.abs(v - next[i]) < 0.5) ? prev : next))
  }
  const measureRef = useRef(measure)
  measureRef.current = measure

  // After every render: one detail line can close while another opens, which
  // moves lamps without changing the list's size.
  useIsoLayoutEffect(() => {
    measureRef.current()
  })

  // On resize, and when a detail line finishes opening or closing.
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const run = () => measureRef.current()
    const ro = new ResizeObserver(run)
    ro.observe(list)
    list.addEventListener('transitionend', run)
    return () => {
      ro.disconnect()
      list.removeEventListener('transitionend', run)
    }
  }, [])

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  // Announce what changed, tracked by step id. The snapshot is updated on
  // every run, even with announcements off, so turning them back on never
  // reports something stale.
  const signature = steps.map((s) => `${s.id}:${s.status}`).join('|')
  useEffect(() => {
    const before = previous.current
    previous.current = new Map(steps.map((s) => [s.id, s.status]))
    if (!announce) {
      setMessage('')
      return
    }
    if (!before) return
    // A reset clears the region, so the next identical message is new text.
    if (steps.every((s) => s.status === 'queued')) {
      setMessage('')
      return
    }
    const next = describeChange(before, steps)
    if (!next) return
    // Clear, then set on the next frame: a repeat of the same sentence still
    // reaches the screen reader as a change.
    setMessage('')
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => setMessage(next))
    // signature stands in for steps, whose identity changes every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, announce])

  // How far the light has travelled: to the running or failed lamp, or the
  // last finished one.
  let reach = steps.findIndex((s) => isOpen(s.status))
  if (reach === -1) {
    for (let i = count - 1; i >= 0; i--) {
      if (steps[i].status === 'done') {
        reach = i
        break
      }
    }
  }
  const failed = reach >= 0 && steps[reach].status === 'failed'
  const top = centers[0] ?? 0
  const length = centers.length > 1 ? centers[centers.length - 1] - top : 0
  const reachPx = reach >= 0 && centers[reach] !== undefined ? centers[reach] - top : 0
  const measured = centers.length === count && count > 0

  // One colour stop at each lamp, fixed to the rail: the light is revealed
  // down to the reached lamp rather than squeezed into it, so its tip is
  // always the reached lamp's hue.
  const lightL = (i: number) => (theme === 'light' ? 0.6 : 0.72) + (count <= 1 ? 0 : (i / (count - 1)) * (theme === 'light' ? 0.06 : 0.12))
  const gradient =
    length > 0
      ? `linear-gradient(180deg, ${centers
          .map((c, i) => `oklch(${lightL(i).toFixed(2)} 0.16 ${hueAt(i).toFixed(0)}) ${(((c - top) / length) * 100).toFixed(2)}%`)
          .join(', ')})`
      : undefined

  return (
    <div {...rest} ref={ref} className={className ? `runrail ${className}` : 'runrail'} data-theme={theme} style={style}>
      <style>{RUN_RAIL_CSS}</style>
      <div className="runrail-track" ref={trackRef}>
        {measured && length > 0 && (
          <div className="runrail-rail" aria-hidden="true" style={{ top, height: length }}>
            <div
              className="runrail-fill"
              data-failed={failed || undefined}
              style={{
                background: gradient,
                boxShadow: theme === 'dark' ? `0 0 8px oklch(0.75 0.15 ${hueAt(Math.max(reach, 0)).toFixed(0)} / 0.6)` : undefined,
                clipPath: `inset(0 -12px ${Math.max(0, length - reachPx)}px -12px)`,
                opacity: reach >= 0 ? 1 : 0,
              }}
            />
            {reach >= 0 && (
              <div
                className="runrail-glow"
                data-failed={failed || undefined}
                style={{ transform: `translateY(${reachPx}px)`, '--runrail-h': hueAt(reach) } as CSSProperties}
              />
            )}
          </div>
        )}

        <ol className="runrail-list" ref={listRef} aria-label={label}>
          {steps.map((step, i) => (
            <li
              key={step.id}
              ref={(el) => {
                rowRefs.current[i] = el
              }}
              className="runrail-step"
              data-status={step.status}
              style={{ '--runrail-h': hueAt(i) } as CSSProperties}
              aria-current={step.status === 'running' ? 'step' : undefined}
            >
              <span
                className="runrail-lamp"
                aria-hidden="true"
                ref={(el) => {
                  lampRefs.current[i] = el
                }}
              >
                <span className="runrail-ring" />
                <span className="runrail-core" />
                <svg className="runrail-icon" viewBox="0 0 16 16">
                  {step.status === 'failed' ? (
                    <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" pathLength={1} />
                  ) : (
                    <path d="M4.5 8.4l2.3 2.3 4.7-5" pathLength={1} />
                  )}
                </svg>
              </span>
              <div className="runrail-text">
                <span className="runrail-label">
                  {step.label}
                  <span className="runrail-sr">, {step.status}</span>
                </span>
                {/* Collapsed details stay mounted for the close transition,
                    but leave the tab order and the accessibility tree. */}
                <span className="runrail-detail-wrap" {...inert(!isOpen(step.status))} aria-hidden={!isOpen(step.status) || undefined}>
                  <span className="runrail-detail">{step.detail}</span>
                </span>
              </div>
              <span className="runrail-time">{step.time}</span>
            </li>
          ))}
        </ol>
      </div>

      {announce && (
        <div role="status" className="runrail-sr">
          {message}
        </div>
      )}
    </div>
  )
})
