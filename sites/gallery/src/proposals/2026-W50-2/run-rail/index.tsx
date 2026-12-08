import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import './styles.css'

type Status = 'queued' | 'running' | 'done' | 'failed'

const STEPS = [
  { label: 'Read the brief', detail: (t: number) => `Parsing ${Math.min(3, 1 + Math.floor(t * 3))} of 3 attachments`, ms: 1300 },
  { label: 'Search the web', detail: (t: number) => `${Math.min(12, 1 + Math.floor(t * 12))} of 12 sources found`, ms: 2400 },
  { label: 'Compare pricing', detail: (t: number) => `Reading ${Math.min(5, 1 + Math.floor(t * 5))} of 5 pricing pages`, ms: 2000 },
  { label: 'Draft the summary', detail: (t: number) => `${Math.round(t * 420)} words written`, ms: 2600 },
  { label: 'Check citations', detail: (t: number) => `Verified ${Math.min(9, Math.floor(t * 9))} of 9 links`, ms: 1500 },
]

// One hue per step, violet at the top running to green at the bottom; the
// rail's light is the same spectrum, so each lamp lights in the colour of the
// light that reached it.
const hue = (i: number) => 285 - i * 30

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}

const fmt = (ms: number) => `${(ms / 1000).toFixed(1)}s`

export default function RunRail() {
  const reduced = usePrefersReducedMotion()
  const [status, setStatus] = useState<Status[]>(() => STEPS.map(() => 'queued'))
  const [elapsed, setElapsed] = useState<number[]>(() => STEPS.map(() => 0))
  const [failStep, setFailStep] = useState(false)
  const [announce, setAnnounce] = useState('')
  const runId = useRef(0)
  const listRef = useRef<HTMLOListElement>(null)
  const lampRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [geo, setGeo] = useState<{ top: number; centers: number[] }>({ top: 0, centers: [] })

  // Lamp centres, so the light stops exactly in each lamp however the rows wrap.
  useLayoutEffect(() => {
    const measure = () => {
      const list = listRef.current
      if (!list) return
      // The rail sits in the list's parent, so measure from there.
      const base = (list.parentElement ?? list).getBoundingClientRect().top
      const centers = lampRefs.current.map((el) => {
        if (!el) return 0
        const r = el.getBoundingClientRect()
        return r.top + r.height / 2 - base
      })
      setGeo({ top: centers[0] ?? 0, centers })
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (listRef.current) ro.observe(listRef.current)
    return () => ro.disconnect()
  }, [status])

  useEffect(() => () => void runId.current++, [])

  const run = async () => {
    const id = ++runId.current
    const fresh: Status[] = STEPS.map(() => 'queued')
    setStatus(fresh)
    setElapsed(STEPS.map(() => 0))
    const started = performance.now()
    for (let i = 0; i < STEPS.length; i++) {
      if (runId.current !== id) return
      setStatus((s) => s.map((v, j) => (j === i ? 'running' : v)))
      setAnnounce(`Step ${i + 1} of ${STEPS.length}: ${STEPS[i].label}`)
      const t0 = performance.now()
      const failing = failStep && i === 3
      const length = failing ? STEPS[i].ms * 0.6 : STEPS[i].ms
      await new Promise<void>((resolve) => {
        const tick = () => {
          if (runId.current !== id) return resolve()
          const t = performance.now() - t0
          setElapsed((e) => e.map((v, j) => (j === i ? Math.min(t, length) : v)))
          if (t >= length) resolve()
          else requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      })
      if (runId.current !== id) return
      if (failing) {
        setStatus((s) => s.map((v, j) => (j === i ? 'failed' : v)))
        setAnnounce(`Failed at step ${i + 1}: ${STEPS[i].label}. Source timed out.`)
        return
      }
      setStatus((s) => s.map((v, j) => (j === i ? 'done' : v)))
    }
    setAnnounce(`Run finished in ${fmt(performance.now() - started)}`)
  }

  const reset = () => {
    runId.current++
    setStatus(STEPS.map(() => 'queued'))
    setElapsed(STEPS.map(() => 0))
    setAnnounce('Run reset')
  }

  // How far the light has travelled: to the running or failed lamp, or the
  // last lamp once every step is done.
  const doneCount = status.filter((s) => s === 'done').length
  const activeIndex = status.findIndex((s) => s === 'running' || s === 'failed')
  const reach = activeIndex >= 0 ? activeIndex : doneCount > 0 ? doneCount - 1 : -1
  const railLength = geo.centers.length ? geo.centers[geo.centers.length - 1] - geo.top : 0
  const reachPx = reach >= 0 && geo.centers.length ? geo.centers[reach] - geo.top : 0
  const failed = status.includes('failed')
  const running = status.includes('running')
  const total = elapsed.reduce((a, b) => a + b, 0)

  const chip = failed
    ? `Failed at step ${activeIndex + 1}`
    : running
      ? `Step ${activeIndex + 1} of ${STEPS.length} · ${fmt(total)}`
      : doneCount === STEPS.length
        ? `Done in ${fmt(total)}`
        : 'Ready'

  return (
    <div className={`rr${reduced ? ' rr-reduced' : ''}`}>
      <div className="rr-card">
        <header className="rr-head">
          <div>
            <p className="rr-eyebrow">Agent run</p>
            <h2 className="rr-title">Competitor pricing brief</h2>
          </div>
          <span className={`rr-chip${failed ? ' is-failed' : ''}${running ? ' is-running' : ''}`}>{chip}</span>
        </header>

        <div className="rr-body">
          <div
            className="rr-rail"
            aria-hidden="true"
            style={{ top: geo.top, height: railLength } as CSSProperties}
          >
            <div
              className={`rr-fill${failed ? ' is-failed' : ''}`}
              style={{ transform: `scaleY(${railLength ? reachPx / railLength : 0})` }}
            />
            {reach >= 0 && (
              <div
                className={`rr-head-glow${failed ? ' is-failed' : ''}`}
                style={{ transform: `translateY(${reachPx}px)`, '--rr-h': hue(Math.max(reach, 0)) } as CSSProperties}
              />
            )}
          </div>

          <ol className="rr-list" ref={listRef}>
            {STEPS.map((step, i) => {
              const s = status[i]
              return (
                <li
                  key={step.label}
                  className={`rr-step is-${s}`}
                  style={{ '--rr-h': hue(i) } as CSSProperties}
                  aria-current={s === 'running' ? 'step' : undefined}
                >
                  <span
                    className="rr-lamp"
                    ref={(el) => {
                      lampRefs.current[i] = el
                    }}
                    aria-hidden="true"
                  >
                    <span className="rr-lamp-ring" />
                    <span className="rr-lamp-core" />
                    <svg className="rr-check" viewBox="0 0 16 16">
                      {s === 'failed' ? (
                        <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" pathLength={1} />
                      ) : (
                        <path d="M4.5 8.4l2.3 2.3 4.7-5" pathLength={1} />
                      )}
                    </svg>
                  </span>
                  <div className="rr-text">
                    <span className="rr-label">
                      {step.label}
                      <span className="rr-sr"> ({s === 'queued' ? (failed ? 'skipped' : 'queued') : s})</span>
                    </span>
                    <span className="rr-detail-wrap">
                      <span className="rr-detail">
                        {s === 'failed' ? 'Source timed out after 3 retries' : step.detail(elapsed[i] / step.ms)}
                      </span>
                    </span>
                  </div>
                  <span className="rr-time">{s === 'queued' ? '' : fmt(elapsed[i])}</span>
                </li>
              )
            })}
          </ol>
        </div>
      </div>

      <div className="rr-controls">
        <button type="button" className="rr-btn rr-btn-primary" onClick={run}>
          {running ? 'Restart' : doneCount || failed ? 'Run again' : 'Run'}
        </button>
        <button type="button" className="rr-btn" onClick={reset}>
          Reset
        </button>
        <label className="rr-toggle">
          <input type="checkbox" checked={failStep} onChange={(e) => setFailStep(e.target.checked)} />
          <span>Step 4 fails</span>
        </label>
      </div>

      <div role="status" className="rr-sr">
        {announce}
      </div>
    </div>
  )
}
