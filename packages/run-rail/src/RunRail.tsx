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

const STATUS_TEXT: Record<RunStepStatus, string> = {
  queued: 'queued',
  running: 'running',
  done: 'done',
  failed: 'failed',
  skipped: 'skipped',
}

export const RunRail = forwardRef<HTMLDivElement, RunRailProps>(function RunRail(
  { steps, theme = 'dark', hues = [285, 165], label = 'Run progress', announce = true, className, style, ...rest },
  ref,
) {
  const listRef = useRef<HTMLOListElement>(null)
  const lampRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [centers, setCenters] = useState<number[]>([])
  const [message, setMessage] = useState('')
  const previous = useRef<RunStepStatus[] | null>(null)

  const count = steps.length
  const hueAt = (i: number) => (count <= 1 ? hues[0] : hues[0] + ((hues[1] - hues[0]) * i) / (count - 1))

  // Lamp centres relative to the root, so the light stops exactly in each
  // lamp however the rows wrap or the detail lines open.
  const measure = () => {
    const list = listRef.current
    const root = list?.parentElement
    if (!list || !root) return
    const base = root.getBoundingClientRect().top
    const next = lampRefs.current.slice(0, count).map((el) => {
      if (!el) return 0
      const r = el.getBoundingClientRect()
      return r.top + r.height / 2 - base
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

  // Announce what changed: a step starting, a failure, and the end of the run.
  const statusKey = steps.map((s) => s.status).join(',')
  useEffect(() => {
    if (!announce) return
    const now = steps.map((s) => s.status)
    const before = previous.current
    previous.current = now
    if (!before) return
    let next = ''
    now.forEach((status, i) => {
      if (status === before[i]) return
      if (status === 'running') next = `Step ${i + 1} of ${count}: ${textOf(steps[i], i)}`
      if (status === 'failed') next = `Failed at step ${i + 1}: ${textOf(steps[i], i)}`
    })
    if (now.every((s) => s === 'done' || s === 'skipped') && now.some((s) => s === 'done') && before.some((s, i) => s !== now[i]))
      next = `All ${count} steps done`
    if (next) setMessage(next)
    // statusKey stands in for the statuses; the steps array identity changes every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusKey, announce, count])

  // How far the light has travelled: to the running or failed lamp, or the
  // last finished one.
  let reach = steps.findIndex((s) => s.status === 'running' || s.status === 'failed')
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

  const gradient = `linear-gradient(180deg, ${[0, 0.3, 0.55, 0.8, 1]
    .map((t, i) => {
      const h = hues[0] + (hues[1] - hues[0]) * t
      const l = theme === 'light' ? 0.6 + t * 0.06 : 0.72 + t * 0.12
      return `oklch(${l.toFixed(2)} ${[0.19, 0.16, 0.13, 0.14, 0.16][i]} ${h.toFixed(0)})`
    })
    .join(', ')})`

  return (
    <div
      {...rest}
      ref={ref}
      className={className ? `runrail ${className}` : 'runrail'}
      data-theme={theme}
      style={style}
    >
      <style>{RUN_RAIL_CSS}</style>
      {measured && length > 0 && (
        <div className="runrail-rail" aria-hidden="true" style={{ top, height: length }}>
          <div
            className="runrail-fill"
            data-failed={failed || undefined}
            style={{
              background: gradient,
              boxShadow: theme === 'dark' ? `0 0 8px oklch(0.75 0.15 ${((hues[0] + hues[1]) / 2).toFixed(0)} / 0.6)` : undefined,
              transform: `scaleY(${reachPx / length})`,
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
                <span className="runrail-sr">, {STATUS_TEXT[step.status]}</span>
              </span>
              <span className="runrail-detail-wrap">
                <span className="runrail-detail">{step.detail}</span>
              </span>
            </div>
            <span className="runrail-time">{step.time}</span>
          </li>
        ))}
      </ol>

      {announce && (
        <div role="status" className="runrail-sr">
          {message}
        </div>
      )}
    </div>
  )
})
