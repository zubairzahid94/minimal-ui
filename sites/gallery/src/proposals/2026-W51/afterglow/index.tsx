import { useCallback, useEffect, useRef, useState } from 'react'
import './styles.css'

type Metric = 'p95' | 'err' | 'rpm'
type Kind = 'better' | 'worse' | 'neutral'

interface Column {
  key: Metric
  label: string
  unit: string
  /** true: a rise is worse; null: direction carries no judgement. */
  worseUp: boolean | null
  fmt: (n: number) => string
}

const COLUMNS: Column[] = [
  { key: 'p95', label: 'p95', unit: 'ms', worseUp: true, fmt: (n) => `${Math.round(n)}` },
  { key: 'err', label: 'Errors', unit: '%', worseUp: true, fmt: (n) => n.toFixed(2) },
  {
    key: 'rpm',
    label: 'Req/min',
    unit: '',
    worseUp: null,
    fmt: (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${Math.round(n)}`),
  },
]

const SERVICES: { name: string; values: Record<Metric, number> }[] = [
  { name: 'api-gateway', values: { p95: 142, err: 0.12, rpm: 18400 } },
  { name: 'auth', values: { p95: 88, err: 0.04, rpm: 6200 } },
  { name: 'billing', values: { p95: 231, err: 0.31, rpm: 940 } },
  { name: 'search', values: { p95: 176, err: 0.09, rpm: 11300 } },
  { name: 'worker-queue', values: { p95: 412, err: 0.58, rpm: 2700 } },
  { name: 'cdn-edge', values: { p95: 34, err: 0.01, rpm: 52100 } },
]

const HUE: Record<Kind, number> = { better: 155, worse: 55, neutral: 245 }
const DECAYS = [3, 8, 20]

// Phosphor cools exponentially. As a progress curve: 1 - e^(-5t), so the
// glow is at 37% a fifth of the way in and gone by the end.
const EXP_DECAY =
  'linear(0, 0.39 10%, 0.63 20%, 0.78 30%, 0.86 40%, 0.92 50%, 0.95 60%, 0.97 70%, 0.985 80%, 0.995 90%, 1)'
const DECAY_EASING =
  typeof CSS !== 'undefined' && CSS.supports('transition-timing-function', 'linear(0, 1)')
    ? EXP_DECAY
    : 'cubic-bezier(0.1, 0.6, 0.3, 1)'

interface Change {
  prev: number
  next: number
  at: number
  kind: Kind
}

const key = (svc: string, m: Metric) => `${svc}:${m}`

function drift(value: number, metric: Metric) {
  const swing = metric === 'err' ? 0.35 : metric === 'p95' ? 0.18 : 0.12
  const r = (Math.random() * 2 - 1) * swing
  // Mostly small moves with the occasional spike, like real traffic.
  const spike = Math.random() < 0.15 ? 2.2 : 1
  const next = value * (1 + r * spike)
  return metric === 'err' ? Math.max(0, Math.round(next * 100) / 100) : Math.max(1, Math.round(next))
}

function ago(ms: number) {
  return ms < 60_000 ? `${(ms / 1000).toFixed(1)}s ago` : `${Math.floor(ms / 60_000)}m ago`
}

export default function Afterglow() {
  const [values, setValues] = useState(() =>
    Object.fromEntries(SERVICES.map((s) => [s.name, { ...s.values }])) as Record<string, Record<Metric, number>>,
  )
  const valuesRef = useRef(values)
  valuesRef.current = values
  const [paused, setPaused] = useState(false)
  const [decay, setDecay] = useState(8)
  const decayRef = useRef(decay)
  decayRef.current = decay
  const [selected, setSelected] = useState<string | null>(null)
  const [, setClock] = useState(0)
  const [message, setMessage] = useState('')
  const changes = useRef<Record<string, Change>>({})
  const heatRefs = useRef<Record<string, HTMLSpanElement | null>>({})
  const numRefs = useRef<Record<string, HTMLSpanElement | null>>({})
  const gutterRefs = useRef<Record<string, HTMLSpanElement | null>>({})

  const change = useCallback((svc: string, metric: Metric) => {
    const col = COLUMNS.find((c) => c.key === metric)!
    const prev = valuesRef.current[svc][metric]
    const next = drift(prev, metric)
    if (next === prev) return
    const rose = next > prev
    const kind: Kind = col.worseUp === null ? 'neutral' : rose === col.worseUp ? 'worse' : 'better'
    const rel = Math.abs(next - prev) / Math.max(prev, 0.01)
    // Mostly constant, so brightness reads as age; a big move starts a little hotter.
    const strength = 0.8 + 0.2 * Math.min(1, rel / 0.3)
    const duration = decayRef.current * 1000
    const k = key(svc, metric)
    changes.current[k] = { prev, next, at: performance.now(), kind }
    valuesRef.current = { ...valuesRef.current, [svc]: { ...valuesRef.current[svc], [metric]: next } }
    setValues(valuesRef.current)

    const heat = heatRefs.current[k]
    const num = numRefs.current[k]
    const gutter = gutterRefs.current[svc]
    for (const el of [heat, gutter]) {
      if (!el) continue
      el.style.setProperty('--ag-h', String(HUE[kind]))
      el.getAnimations().forEach((a) => a.cancel())
      el.animate([{ opacity: strength }, { opacity: 0 }], { duration, easing: DECAY_EASING, fill: 'forwards' })
    }
    if (num) {
      num.style.setProperty('--ag-h', String(HUE[kind]))
      num.getAnimations().forEach((a) => a.cancel())
      // White-hot first, cooling into the hue, then back to the cell's colour.
      num.animate(
        [
          { color: '#fff', textShadow: `0 0 10px oklch(0.9 0.12 ${HUE[kind]} / 0.9)` },
          { color: `oklch(0.9 0.1 ${HUE[kind]})`, textShadow: `0 0 6px oklch(0.8 0.14 ${HUE[kind]} / 0.4)`, offset: 0.3 },
          { color: 'rgba(255, 255, 255, 0.82)', textShadow: '0 0 0 transparent' },
        ],
        { duration: Math.min(1600, duration * 0.4), easing: 'ease-out' },
      )
    }
  }, [])

  const randomChange = useCallback(() => {
    const svc = SERVICES[Math.floor(Math.random() * SERVICES.length)].name
    const metric = COLUMNS[Math.floor(Math.random() * COLUMNS.length)].key
    change(svc, metric)
  }, [change])

  // The feed: an update every 0.6 to 1.6 s, paused by the button or a hidden tab.
  useEffect(() => {
    if (paused) return
    let timer = 0
    const loop = () => {
      timer = window.setTimeout(() => {
        if (!document.hidden) randomChange()
        loop()
      }, 600 + Math.random() * 1000)
    }
    loop()
    return () => window.clearTimeout(timer)
  }, [paused, randomChange])

  // Readout ages tick while a row is selected.
  useEffect(() => {
    if (!selected) return
    const id = window.setInterval(() => setClock((n) => n + 1), 100)
    return () => window.clearInterval(id)
  }, [selected])

  const burst = () => {
    const cells = SERVICES.flatMap((s) => COLUMNS.map((c) => [s.name, c.key] as const)).sort(() => Math.random() - 0.5)
    cells.slice(0, 6).forEach(([svc, m], i) => window.setTimeout(() => change(svc, m), i * 220))
  }

  const select = (svc: string) => {
    const next = selected === svc ? null : svc
    setSelected(next)
    if (!next) return
    const now = performance.now()
    const parts = COLUMNS.map((c) => {
      const ch = changes.current[key(next, c.key)]
      const v = `${c.label} ${c.fmt(valuesRef.current[next][c.key])}${c.unit}`
      return ch ? `${v}, changed ${Math.round((now - ch.at) / 1000)} seconds ago` : v
    })
    setMessage(`${next}: ${parts.join('; ')}`)
  }

  const now = performance.now()

  return (
    <div className="ag">
      <div className="ag-card">
        <header className="ag-head">
          <div>
            <p className="ag-eyebrow">Production · live</p>
            <h2 className="ag-title">Service health</h2>
          </div>
          <span className={`ag-live${paused ? ' is-paused' : ''}`}>
            <span className="ag-live-dot" aria-hidden="true" />
            {paused ? 'Paused' : 'Live'}
          </span>
        </header>

        <div className="ag-body">
          <table className="ag-table">
            <thead>
              <tr>
                <th scope="col">Service</th>
                {COLUMNS.map((c) => (
                  <th key={c.key} scope="col" className="ag-num">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SERVICES.map(({ name }) => (
                <tr key={name} className={selected === name ? 'is-selected' : undefined}>
                  <th scope="row">
                    <span
                      className="ag-gutter"
                      aria-hidden="true"
                      ref={(el) => {
                        gutterRefs.current[name] = el
                      }}
                    />
                    <button type="button" className="ag-name" aria-pressed={selected === name} onClick={() => select(name)}>
                      {name}
                    </button>
                  </th>
                  {COLUMNS.map((c) => {
                    const k = key(name, c.key)
                    return (
                      <td key={c.key} className="ag-num">
                        <span
                          className="ag-heat"
                          aria-hidden="true"
                          ref={(el) => {
                            heatRefs.current[k] = el
                          }}
                        />
                        <span
                          className="ag-val"
                          ref={(el) => {
                            numRefs.current[k] = el
                          }}
                        >
                          {c.fmt(values[name][c.key])}
                          <span className="ag-unit">{c.unit}</span>
                        </span>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={`ag-readout${selected ? ' is-open' : ''}`}>
          <div className="ag-readout-inner">
            {selected &&
              COLUMNS.map((c) => {
                const ch = changes.current[key(selected, c.key)]
                return (
                  <div key={c.key} className="ag-line">
                    <span className="ag-line-label">{c.label}</span>
                    {ch ? (
                      <>
                        <span>
                          {c.fmt(ch.prev)} → <b className={`is-${ch.kind}`}>{c.fmt(ch.next)}</b>
                          {c.unit}
                        </span>
                        <span className="ag-line-age">{ago(now - ch.at)}</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {c.fmt(values[selected][c.key])}
                          {c.unit}
                        </span>
                        <span className="ag-line-age">no change yet</span>
                      </>
                    )}
                  </div>
                )
              })}
          </div>
        </div>
      </div>

      <div className="ag-controls">
        <button type="button" className="ag-btn ag-btn-primary" onClick={() => setPaused((p) => !p)}>
          {paused ? 'Resume feed' : 'Pause feed'}
        </button>
        <button type="button" className="ag-btn" onClick={burst}>
          Burst of 6
        </button>
        <fieldset className="ag-seg">
          <legend className="ag-sr">Afterglow length</legend>
          {DECAYS.map((d) => (
            <label key={d} className={decay === d ? 'is-on' : undefined}>
              <input type="radio" name="ag-decay" value={d} checked={decay === d} onChange={() => setDecay(d)} />
              {d}s
            </label>
          ))}
        </fieldset>
      </div>
      <p className="ag-hint">
        Brighter means more recent. Tap “Burst of 6” and read the order from the glow; tap a service for its readout.
      </p>

      <div role="status" className="ag-sr">
        {message}
      </div>
    </div>
  )
}
