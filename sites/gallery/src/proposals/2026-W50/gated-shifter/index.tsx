import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import './styles.css'

// The slot, in the 300 x 280 viewBox: straight through the safe positions,
// then a dogleg before the guarded one.
const PATH: [number, number][] = [
  [90, 40],
  [90, 170],
  [150, 170],
  [150, 240],
]
const OPTIONS = [
  { label: 'Private', s: 0, note: 'Only you can open it.' },
  { label: 'Team', s: 65, note: 'Everyone in Acme can open it.' },
  { label: 'Link', s: 130, note: 'Anyone with the link can open it.' },
  { label: 'Public', s: 260, note: 'Listed and searchable on the internet.' },
]
const GATED = 3 // index behind the gate
const PIVOT: [number, number] = [120, 140]
const SETTLE_TAU = 0.07
const TRAVEL_TAU = 0.12
const DETENT_PULL = 10 // arc-length units where a notch starts to pull
const SEARCH = 24 // how far along the slot one move may travel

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

const SEGS = PATH.slice(1).map((p, i) => {
  const a = PATH[i]
  return { a, b: p, len: Math.hypot(p[0] - a[0], p[1] - a[1]) }
})
const LENGTH = SEGS.reduce((n, s) => n + s.len, 0)

function pointAt(s: number): [number, number] {
  let rest = Math.min(LENGTH, Math.max(0, s))
  for (const seg of SEGS) {
    if (rest <= seg.len) {
      const t = rest / seg.len
      return [seg.a[0] + (seg.b[0] - seg.a[0]) * t, seg.a[1] + (seg.b[1] - seg.a[1]) * t]
    }
    rest -= seg.len
  }
  return PATH[PATH.length - 1]
}

const nearestIndex = (s: number) =>
  OPTIONS.reduce((best, o, i) => (Math.abs(o.s - s) < Math.abs(OPTIONS[best].s - s) ? i : best), 0)

export default function GatedShifter() {
  const reduced = usePrefersReducedMotion()
  const svgRef = useRef<SVGSVGElement>(null)
  const radios = useRef<(HTMLButtonElement | null)[]>([])
  const [value, setValue] = useState(1)
  const [s, setSState] = useState(OPTIONS[1].s)
  const sRef = useRef(s)
  const raw = useRef(s) // where the hand is, before the notches pull
  const frame = useRef(0)
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null)
  const [announce, setAnnounce] = useState('')

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const setS = (v: number) => {
    sRef.current = v
    setSState(v)
  }

  const commit = (i: number) => {
    setValue(i)
    setAnnounce(`Visibility: ${OPTIONS[i].label}. ${OPTIONS[i].note}`)
  }

  const travelTo = (i: number, tau: number) => {
    cancelAnimationFrame(frame.current)
    const target = OPTIONS[i].s
    raw.current = target
    // The value is decided the moment the lever is let go or a label is
    // tapped; the travel only shows it.
    commit(i)
    if (reduced) return setS(target)
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 30))
      last = now
      const next = target + (sRef.current - target) * Math.exp(-dt / tau)
      if (Math.abs(next - target) < 0.2) {
        setS(target)
        frame.current = 0
        return
      }
      setS(next)
      frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  const toSvg = (e: PointerEvent) => {
    const rect = svgRef.current!.getBoundingClientRect()
    const k = 300 / rect.width
    return [(e.clientX - rect.left) * k, (e.clientY - rect.top) * k] as const
  }

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if (drag.current) return
    const [x, y] = toSvg(e)
    const [kx, ky] = pointAt(sRef.current)
    if (Math.hypot(x - kx, y - ky) > 44) return // grab the knob, not the plate
    cancelAnimationFrame(frame.current)
    e.currentTarget.setPointerCapture(e.pointerId)
    raw.current = sRef.current
    drag.current = { id: e.pointerId, dx: kx - x, dy: ky - y }
  }

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const [x, y] = toSvg(e)
    const tx = x + d.dx
    const ty = y + d.dy
    // The lever can only slide along the slot, and only from where it is:
    // search a short stretch either side of the current position. Pulling
    // straight down past the corner finds nothing closer than the corner,
    // which is the gate.
    let best = raw.current
    let bestDist = Infinity
    for (let c = raw.current - SEARCH; c <= raw.current + SEARCH; c += 0.5) {
      const [px, py] = pointAt(c)
      const dist = Math.hypot(px - tx, py - ty)
      if (dist < bestDist) {
        bestDist = dist
        best = Math.min(LENGTH, Math.max(0, c))
      }
    }
    raw.current = best
    const n = OPTIONS[nearestIndex(best)].s
    setS(Math.abs(best - n) < DETENT_PULL ? n + (best - n) * 0.35 : best)
  }

  const onPointerUp = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    travelTo(nearestIndex(raw.current), SETTLE_TAU)
  }

  const onRadioKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = i
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = Math.min(OPTIONS.length - 1, i + 1)
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = Math.max(0, i - 1)
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = GATED - 1
    else return
    e.preventDefault()
    if (next === GATED && i !== GATED && !e.shiftKey) {
      setAnnounce(`${OPTIONS[GATED].label} is behind the gate. Press Shift and the arrow to move into it.`)
      return
    }
    if (next === i) return
    radios.current[next]?.focus()
    // Keyboard moves are instant, no travel to wait on.
    cancelAnimationFrame(frame.current)
    raw.current = OPTIONS[next].s
    setS(OPTIONS[next].s)
    commit(next)
  }

  const [kx, ky] = pointAt(s)
  const nearCorner = Math.abs(s - 130) < 2 && drag.current !== null
  const pathD = PATH.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')

  return (
    <div className="gs">
      <div className="gs-readout">
        <span className="gs-value">{OPTIONS[value].label}</span>
        <span className="gs-meta">
          pos {value + 1}/4 · s {Math.round(s).toString().padStart(3, '0')}
          {nearCorner ? ' · gate' : ''}
        </span>
      </div>

      <div className="gs-stage">
        <svg
          ref={svgRef}
          className="gs-plate"
          viewBox="0 0 300 280"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-hidden="true"
        >
          <rect className="gs-base" x="40" y="10" width="146" height="260" rx="24" />
          <path className="gs-slot-shadow" d={pathD} />
          <path className="gs-slot" d={pathD} />
          {OPTIONS.map((o, i) => {
            const [px, py] = pointAt(o.s)
            return <circle key={o.label} className={i === value ? 'gs-notch is-on' : 'gs-notch'} cx={px} cy={py} r="3" />
          })}
          {/* The gate: a pin in the corner the lever has to go around. */}
          <circle className="gs-gate-pin" cx="90" cy="196" r="5" />
          <line className="gs-shaft" x1={PIVOT[0]} y1={PIVOT[1]} x2={kx} y2={ky} />
          <circle className="gs-knob-shadow" cx={kx + 2} cy={ky + 4} r="20" />
          <circle className="gs-knob" cx={kx} cy={ky} r="20" />
          <circle className="gs-knob-cap" cx={kx} cy={ky} r="11" />
        </svg>

        <div className="gs-labels" role="radiogroup" aria-label="Visibility">
          {OPTIONS.map((o, i) => {
            const [, py] = pointAt(o.s)
            return (
              <button
                key={o.label}
                ref={(el) => {
                  radios.current[i] = el
                }}
                type="button"
                role="radio"
                aria-checked={i === value}
                tabIndex={i === value ? 0 : -1}
                className={i === value ? 'gs-label is-on' : 'gs-label'}
                style={{ top: `${(py / 280) * 100}%` }}
                onClick={() => travelTo(i, TRAVEL_TAU)}
                onKeyDown={(e) => onRadioKey(e, i)}
              >
                {o.label}
                {i === GATED && <span className="gs-gated"> · gated</span>}
              </button>
            )
          })}
        </div>
      </div>

      <p className="gs-note">{OPTIONS[value].note}</p>
      <p className="gs-hint">
        Drag the knob, or tap a label. Straight down stops at the gate: push right, then down, to go Public. Keys: arrows,
        Shift plus arrow through the gate.
      </p>

      <div role="status" className="gs-sr">
        {announce}
      </div>
    </div>
  )
}
