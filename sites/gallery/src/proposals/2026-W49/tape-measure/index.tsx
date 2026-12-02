import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import './styles.css'

const MIN = 0
const MAX = 150 // cm
const STEP = 1
const FRICTION = 3.2 // per second, exponential decay of a flick's velocity
const SETTLE_TAU = 0.08 // seconds, how fast the tape settles onto a whole unit
const RUBBER = 0.3 // how much of an overdrag past either end shows
const SPOOL_UNITS_PER_TURN = 24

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

const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v))
const snap = (v: number) => clamp(Math.round(v / STEP) * STEP)

export default function TapeMeasure() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [trackWidth, setTrackWidth] = useState(0)
  const [value, setValueState] = useState(42)
  const valueRef = useRef(42)
  const frame = useRef(0)
  const drag = useRef<{ startX: number; startValue: number; samples: { t: number; v: number }[] } | null>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setTrackWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const pxPerUnit = trackWidth > 0 ? trackWidth / (MAX - MIN) : 1

  const setValue = (v: number) => {
    valueRef.current = v
    setValueState(v)
  }

  const stopMotion = () => {
    cancelAnimationFrame(frame.current)
    frame.current = 0
  }

  // Settle onto a target: exponential approach, which reads as the tape
  // easing into its detent.
  const settleTo = (target: number) => {
    stopMotion()
    if (reduced) {
      setValue(target)
      return
    }
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      const next = target + (valueRef.current - target) * Math.exp(-dt / SETTLE_TAU)
      if (Math.abs(next - target) < 0.01) {
        setValue(target)
        frame.current = 0
        return
      }
      setValue(next)
      frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  // A flick keeps the tape running out (or reeling in) until friction stops
  // it, then it settles on the nearest whole unit.
  const coast = (velocity: number) => {
    stopMotion()
    let v = velocity
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      v *= Math.exp(-FRICTION * dt)
      let next = valueRef.current + v * dt
      if (next <= MIN || next >= MAX) {
        next = clamp(next)
        v = 0
      }
      setValue(next)
      if (Math.abs(v) < 8) {
        settleTo(snap(next))
        return
      }
      frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  const onTabPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) return // ignore a second finger mid-drag
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    stopMotion()
    drag.current = { startX: e.clientX, startValue: valueRef.current, samples: [{ t: e.timeStamp, v: valueRef.current }] }
  }

  const onTabPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    let raw = d.startValue + (e.clientX - d.startX) / pxPerUnit
    // Past either end the tape resists instead of hitting a wall.
    if (raw > MAX) raw = MAX + (raw - MAX) * RUBBER
    if (raw < MIN) raw = MIN + (raw - MIN) * RUBBER
    setValue(raw)
    d.samples.push({ t: e.timeStamp, v: raw })
    while (d.samples.length > 2 && e.timeStamp - d.samples[0].t > 80) d.samples.shift()
  }

  const onTabPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    const current = valueRef.current
    if (current > MAX || current < MIN || reduced) {
      settleTo(snap(current))
      return
    }
    const first = d.samples[0]
    const lastSample = d.samples[d.samples.length - 1]
    const dt = (lastSample.t - first.t) / 1000
    const velocity = dt > 0 ? (lastSample.v - first.v) / dt : 0
    if (Math.abs(velocity) < 20) settleTo(snap(current))
    else coast(velocity)
  }

  // Pressing anywhere on the track runs the tape out (or back) to that mark.
  const onTrackPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    settleTo(snap((e.clientX - rect.left) / pxPerUnit))
  }

  // Keyboard changes are instant: they repeat too often to animate.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const big = 10 * STEP
    const keys: Record<string, number> = {
      ArrowRight: e.shiftKey ? big : STEP,
      ArrowUp: e.shiftKey ? big : STEP,
      ArrowLeft: e.shiftKey ? -big : -STEP,
      ArrowDown: e.shiftKey ? -big : -STEP,
      PageUp: big,
      PageDown: -big,
    }
    let next: number | null = null
    if (e.key in keys) next = snap(valueRef.current + keys[e.key])
    if (e.key === 'Home') next = MIN
    if (e.key === 'End') next = MAX
    if (next === null) return
    e.preventDefault()
    stopMotion()
    setValue(next)
  }

  const x = value * pxPerUnit
  const settled = snap(value)
  const labels = []
  for (let u = 10; u <= MAX; u += 10) labels.push(u)

  return (
    <div className="tm">
      <div className="tm-readout" aria-hidden="true">
        <span className="tm-num">{value.toFixed(1)}</span>
        <span className="tm-unit">cm</span>
        <span className="tm-alt">{(value / 2.54).toFixed(1)} in</span>
      </div>

      <div className="tm-body">
        <div className="tm-case" aria-hidden="true">
          <div className="tm-spool" style={{ transform: `rotate(${(value / SPOOL_UNITS_PER_TURN) * 360}deg)` }}>
            <span />
          </div>
          <div className="tm-slot" />
        </div>

        <div className="tm-track" ref={trackRef} onPointerDown={onTrackPointerDown}>
          <div
            className="tm-tape"
            aria-hidden="true"
            style={{
              clipPath: `inset(0 ${Math.max(0, trackWidth - x)}px 0 0)`,
              backgroundSize: `${pxPerUnit}px 28%, ${pxPerUnit * 5}px 45%, ${pxPerUnit * 10}px 62%`,
            }}
          >
            {labels.map((u) => (
              <span key={u} className="tm-label" style={{ left: u * pxPerUnit }}>
                {u}
              </span>
            ))}
          </div>
          <div
            className="tm-tab"
            role="slider"
            tabIndex={0}
            aria-label="Length"
            aria-valuemin={MIN}
            aria-valuemax={MAX}
            aria-valuenow={settled}
            aria-valuetext={`${settled} centimeters`}
            style={{ transform: `translateX(${x}px)` }}
            onPointerDown={onTabPointerDown}
            onPointerMove={onTabPointerMove}
            onPointerUp={onTabPointerUp}
            onPointerCancel={onTabPointerUp}
            onKeyDown={onKeyDown}
          />
        </div>
      </div>

      <p className="tm-hint">Drag the tab or flick it. Press the track to run the tape to a mark. Arrow keys step 1, Shift steps 10.</p>
    </div>
  )
}
