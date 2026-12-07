import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import './styles.css'

const DAY = 1440 // minutes
const C = 150
const R = 132
const HOUR_GRAB = 0.5 * R // pointer inside this radius grabs the hour hand
const SETTLE_TAU = 0.07 // seconds, the hands easing into place
const TRAVEL_TAU = 0.12 // seconds, the hands sweeping to a tapped mark
const TAP_SLOP = 6 // px of movement before a press counts as a drag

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

const mod = (n: number, m: number) => ((n % m) + m) % m
const wrap = (d: number, half: number) => mod(d + half, half * 2) - half

function format(m: number) {
  const total = mod(Math.round(m), DAY)
  const h24 = Math.floor(total / 60)
  const mm = String(total % 60).padStart(2, '0')
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return { h12, mm, ampm: h24 < 12 ? 'AM' : 'PM', h24: String(h24).padStart(2, '0') }
}

type Drag = { id: number; hand: 'minute' | 'hour'; lastAngle: number; startX: number; startY: number; moved: boolean }

export default function GearedClock() {
  const reduced = usePrefersReducedMotion()
  const svgRef = useRef<SVGSVGElement>(null)
  // Unbounded minutes: winding forward a full day keeps counting, so the
  // hands never jump at midnight. Display wraps it.
  const [minutes, setMinutesState] = useState(9 * 60 + 41)
  const minutesRef = useRef(minutes)
  const frame = useRef(0)
  const drag = useRef<Drag | null>(null)
  const [announce, setAnnounce] = useState('')

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const setMinutes = (m: number) => {
    minutesRef.current = m
    setMinutesState(m)
  }

  const stop = () => {
    cancelAnimationFrame(frame.current)
    frame.current = 0
  }

  const animateTo = (target: number, tau: number) => {
    stop()
    const done = () => {
      setMinutes(target)
      const f = format(target)
      setAnnounce(`${f.h12}:${f.mm} ${f.ampm}`)
    }
    if (reduced) return done()
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 30))
      last = now
      const next = target + (minutesRef.current - target) * Math.exp(-dt / tau)
      if (Math.abs(next - target) < 0.02) {
        frame.current = 0
        return done()
      }
      setMinutes(next)
      frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  // Angle from 12 o'clock, clockwise, in degrees.
  const polar = (e: PointerEvent) => {
    const rect = svgRef.current!.getBoundingClientRect()
    const k = 300 / rect.width
    const x = (e.clientX - rect.left) * k - C
    const y = (e.clientY - rect.top) * k - C
    return { r: Math.hypot(x, y), a: mod((Math.atan2(y, x) * 180) / Math.PI + 90, 360) }
  }

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if (drag.current) return
    const { r, a } = polar(e)
    if (r > R + 12) return
    stop()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = {
      id: e.pointerId,
      hand: r < HOUR_GRAB ? 'hour' : 'minute',
      lastAngle: a,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    }
  }

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < TAP_SLOP) return
    const { a } = polar(e)
    // Past the slop the turn counts from where the press began, so the
    // first few degrees are not lost.
    d.moved = true
    const delta = wrap(a - d.lastAngle, 180)
    d.lastAngle = a
    // The gear train: the minute hand turns 6 degrees a minute, the hour
    // hand half a degree. Whichever hand is held, the other follows.
    setMinutes(minutesRef.current + (d.hand === 'minute' ? delta / 6 : delta * 2))
  }

  const onPointerUp = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    const m = minutesRef.current
    if (d.moved) {
      // Minutes land on a whole minute; a fast hour-hand turn lands on five.
      const unit = d.hand === 'minute' ? 1 : 5
      animateTo(Math.round(m / unit) * unit, SETTLE_TAU)
      return
    }
    // A tap sends the held hand to that mark, the short way round.
    const { a } = polar(e)
    if (d.hand === 'minute') {
      const target = Math.round(a / 6)
      animateTo(Math.round(m) + wrap(target - mod(Math.round(m), 60), 30), TRAVEL_TAU)
    } else {
      const hourPos = mod(m, 720) / 60
      const wanted = mod(Math.round(a / 30), 12) + mod(m, 60) / 60
      animateTo(Math.round(m + wrap(wanted - hourPos, 6) * 60), TRAVEL_TAU)
    }
  }

  // Keyboard changes are instant: nobody wants to wait on an arrow key.
  const jump = (delta: number) => {
    stop()
    const next = Math.round(minutesRef.current) + delta
    setMinutes(next)
    const f = format(next)
    setAnnounce(`${f.h12}:${f.mm} ${f.ampm}`)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 15 : 1
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') jump(step)
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') jump(-step)
    else if (e.key === 'PageUp') jump(60)
    else if (e.key === 'PageDown') jump(-60)
    else if (e.key === 'Home') jump(-mod(Math.round(minutesRef.current), DAY))
    else if (e.key === 'End') jump(DAY - 1 - mod(Math.round(minutesRef.current), DAY))
    else return
    e.preventDefault()
  }

  // AM and PM leave both hands where they are: only the day disc turns.
  const flipHalf = () => {
    const pm = mod(Math.round(minutesRef.current), DAY) >= 720
    animateTo(Math.round(minutesRef.current) + (pm ? -720 : 720), TRAVEL_TAU)
  }

  const m = minutes
  const minuteDeg = mod(m, 60) * 6
  const hourDeg = mod(m, 720) * 0.5
  const discDeg = (mod(m, DAY) / DAY) * 360 - 180 // sun on top at noon
  const f = format(m)
  const total = mod(Math.round(m), DAY)

  return (
    <div className="gc">
      <div className="gc-readout">
        <span className="gc-time">
          {f.h12}:{f.mm}
        </span>
        <button type="button" className="gc-ampm" onClick={flipHalf} aria-label={`${f.ampm}, switch to ${f.ampm === 'AM' ? 'PM' : 'AM'}`}>
          {f.ampm}
        </button>
        <span className="gc-meta">
          {f.h24}:{f.mm}
          <br />
          min {minuteDeg.toFixed(1).padStart(5, '0')}° · hr {hourDeg.toFixed(1).padStart(5, '0')}°
        </span>
      </div>

      <div
        className="gc-face-wrap"
        role="slider"
        tabIndex={0}
        aria-label="Time"
        aria-valuemin={0}
        aria-valuemax={DAY - 1}
        aria-valuenow={total}
        aria-valuetext={`${f.h12}:${f.mm} ${f.ampm}`}
        onKeyDown={onKeyDown}
      >
        <svg
          ref={svgRef}
          className="gc-face"
          viewBox="0 0 300 300"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-hidden="true"
        >
          <defs>
            <clipPath id="gc-aperture">
              <path d={`M${C - 34} ${C + 74} A34 34 0 0 1 ${C + 34} ${C + 74} Z`} />
            </clipPath>
          </defs>

          <circle className="gc-dial" cx={C} cy={C} r={R} />
          <circle className="gc-hour-zone" cx={C} cy={C} r={HOUR_GRAB} />

          {/* Day and night disc behind its aperture at six o'clock. */}
          <g clipPath="url(#gc-aperture)">
            <g transform={`rotate(${discDeg} ${C} ${C + 74})`}>
              <path className="gc-day" d={`M${C - 34} ${C + 74} A34 34 0 0 1 ${C + 34} ${C + 74} Z`} />
              <path className="gc-night" d={`M${C + 34} ${C + 74} A34 34 0 0 1 ${C - 34} ${C + 74} Z`} />
              <circle className="gc-sun" cx={C} cy={C + 74 - 20} r="7" />
              <circle className="gc-moon" cx={C} cy={C + 74 + 20} r="6" />
              <circle className="gc-moon-cut" cx={C + 3} cy={C + 74 + 18} r="5" />
            </g>
          </g>
          <path className="gc-aperture-rim" d={`M${C - 34} ${C + 74} A34 34 0 0 1 ${C + 34} ${C + 74} Z`} />

          {Array.from({ length: 60 }, (_, i) => {
            const rad = ((i * 6 - 90) * Math.PI) / 180
            const major = i % 5 === 0
            const r2 = R - (major ? 14 : 7)
            return (
              <line
                key={i}
                className={major ? 'gc-tick gc-tick-major' : 'gc-tick'}
                x1={C + Math.cos(rad) * (R - 3)}
                y1={C + Math.sin(rad) * (R - 3)}
                x2={C + Math.cos(rad) * r2}
                y2={C + Math.sin(rad) * r2}
              />
            )
          })}
          {Array.from({ length: 12 }, (_, i) => {
            const rad = ((i * 30 - 90) * Math.PI) / 180
            return (
              <text key={i} className="gc-num" x={C + Math.cos(rad) * (R - 30)} y={C + Math.sin(rad) * (R - 30)}>
                {i === 0 ? 12 : i}
              </text>
            )
          })}

          <g transform={`rotate(${hourDeg} ${C} ${C})`}>
            <rect className="gc-hand gc-hand-hour" x={C - 3.5} y={C - 72} width="7" height="84" rx="3.5" />
          </g>
          <g transform={`rotate(${minuteDeg} ${C} ${C})`}>
            <rect className="gc-hand gc-hand-minute" x={C - 2} y={C - 112} width="4" height="124" rx="2" />
            <circle className="gc-grip" cx={C} cy={C - 104} r="12" />
          </g>
          <circle className="gc-hub" cx={C} cy={C} r="6" />
        </svg>
      </div>

      <p className="gc-hint">
        Turn the long hand and the short one follows. Grab near the center to turn hours. Tap a mark to send a hand there.
        Arrows step a minute, Shift 15, Page Up and Down an hour.
      </p>

      <div role="status" className="gc-sr">
        {announce}
      </div>
    </div>
  )
}
