import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import './styles.css'

// Sync slider. The lit track is the saved value; hatching is the unsaved span;
// light pours across it while the request is out, and the answer closes it.

type Phase = 'idle' | 'editing' | 'pending' | 'saved' | 'failed'

// Light approaches the target on an exponential: quick at first, easing in
// for as long as the request is out. It never arrives on its own.
const TAU = 380
const KEY_COMMIT_DELAY = 500

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

interface RowProps {
  label: string
  description: string
  min: number
  max: number
  step: number
  initial: number
  format: (v: number) => string
  /** The fake server's rule. Returns a reason to refuse, or null. */
  refuse?: (v: number) => string | null
  /** Where the server's rule sits on the track, drawn as a tick. */
  cap?: number
  reduced: boolean
  announce: (t: string) => void
}

function SyncSliderRow({ label, description, min, max, step, initial, format, refuse, cap, reduced, announce }: RowProps) {
  const id = useId()
  const trackRef = useRef<HTMLDivElement>(null)
  const [value, setValue] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [lit, setLit] = useState(initial)
  const [phase, setPhase] = useState<Phase>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [message, setMessage] = useState('')
  const [bloom, setBloom] = useState(0)
  const [flash, setFlash] = useState(0)
  const [dragging, setDragging] = useState(false)
  const req = useRef(0)
  const raf = useRef(0)
  const keyTimer = useRef(0)
  const pointerId = useRef<number | null>(null)
  const savedRef = useRef(initial)
  const valueRef = useRef(initial)

  useEffect(
    () => () => {
      req.current++
      cancelAnimationFrame(raf.current)
      clearTimeout(keyTimer.current)
    },
    [],
  )

  const pct = (v: number) => ((v - min) / (max - min)) * 100
  const snap = (v: number) => Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min))

  const change = (v: number) => {
    const next = snap(v)
    valueRef.current = next
    setValue(next)
    // A new edit cancels any request in flight; the saved value stays put.
    if (phase === 'pending') {
      req.current++
      cancelAnimationFrame(raf.current)
      setLit(savedRef.current)
    }
    setPhase(next === savedRef.current ? 'idle' : 'editing')
  }

  const commit = () => {
    const target = valueRef.current
    const from = savedRef.current
    if (target === from) {
      setPhase('idle')
      return
    }
    const id = ++req.current
    setPhase('pending')
    setMessage('')
    const start = performance.now()
    const latency = 520 + Math.random() * 700

    const tick = (now: number) => {
      if (req.current !== id) return
      const t = now - start
      setElapsed(t)
      const k = reduced ? 0 : 1 - Math.exp(-t / TAU)
      // Stops at 92% of the gap: the answer closes the rest.
      setLit(from + (target - from) * k * 0.92)
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)

    window.setTimeout(() => {
      if (req.current !== id) return
      cancelAnimationFrame(raf.current)
      const ms = Math.round(performance.now() - start)
      const reason = refuse?.(target) ?? null
      if (reason) {
        setLit(from)
        valueRef.current = from
        setValue(from)
        setPhase('failed')
        setFlash((n) => n + 1)
        const text = `${reason} Back to ${format(from)}.`
        setMessage(text)
        announce(`${label}: ${text}`)
      } else {
        savedRef.current = target
        setSaved(target)
        setLit(target)
        setPhase('saved')
        setBloom((n) => n + 1)
        setMessage(`Saved ${format(target)} in ${ms}ms`)
        announce(`${label} saved: ${format(target)}.`)
      }
    }, latency)
  }

  const fromPointer = (clientX: number) => {
    const r = trackRef.current?.getBoundingClientRect()
    if (!r) return
    const ratio = Math.min(1, Math.max(0, (clientX - r.left) / r.width))
    change(min + ratio * (max - min))
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== null) return // ignore a second finger
    if (e.pointerType === 'mouse' && e.button !== 0) return
    pointerId.current = e.pointerId
    e.currentTarget.setPointerCapture(e.pointerId)
    e.currentTarget.focus({ preventScroll: true })
    setDragging(true)
    fromPointer(e.clientX)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== pointerId.current) return
    fromPointer(e.clientX)
  }
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== pointerId.current) return
    pointerId.current = null
    setDragging(false)
    commit()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const big = step * Math.max(1, Math.round((max - min) / step / 10))
    const map: Record<string, number> = {
      ArrowRight: valueRef.current + step,
      ArrowUp: valueRef.current + step,
      ArrowLeft: valueRef.current - step,
      ArrowDown: valueRef.current - step,
      PageUp: valueRef.current + big,
      PageDown: valueRef.current - big,
      Home: min,
      End: max,
    }
    if (!(e.key in map)) return
    e.preventDefault()
    change(map[e.key])
    clearTimeout(keyTimer.current)
    keyTimer.current = window.setTimeout(commit, KEY_COMMIT_DELAY)
  }

  const lo = Math.min(saved, value)
  const hi = Math.max(saved, value)
  const showHatch = phase === 'editing' || phase === 'pending'

  const readout =
    phase === 'editing'
      ? `${format(value)} · not saved`
      : phase === 'pending'
        ? `Saving ${format(value)} · ${(elapsed / 1000).toFixed(1)}s`
        : phase === 'idle'
          ? `Saved ${format(saved)}`
          : message

  return (
    <li className="ssl-row" data-phase={phase}>
      <div className="ssl-top">
        <div className="ssl-text">
          <span className="ssl-label" id={`${id}-label`}>
            {label}
          </span>
          <span className="ssl-desc" id={`${id}-desc`}>
            {description}
          </span>
        </div>
        <span className="ssl-value" aria-hidden="true">
          {format(value)}
        </span>
      </div>

      <div
        ref={trackRef}
        className="ssl-track"
        data-dragging={dragging || undefined}
        role="slider"
        tabIndex={0}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-desc ${id}-status`}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${format(value)}${phase === 'editing' || phase === 'pending' ? ', not saved yet' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
        style={
          {
            '--ssl-lit': `${pct(lit)}%`,
            '--ssl-lo': `${pct(lo)}%`,
            '--ssl-hi': `${pct(hi)}%`,
            '--ssl-value': `${pct(value)}%`,
          } as CSSProperties
        }
      >
        <span className="ssl-fill" aria-hidden="true" />
        {showHatch && (
          <span className="ssl-hatch" data-dir={value > saved ? 'up' : 'down'} aria-hidden="true" />
        )}
        {cap !== undefined && (
          <span className="ssl-cap" aria-hidden="true" style={{ left: `${pct(cap)}%` }}>
            <span>plan cap</span>
          </span>
        )}
        <span key={`b${bloom}`} className="ssl-bloom" data-on={bloom > 0 || undefined} aria-hidden="true" />
        <span key={`f${flash}`} className="ssl-flash" data-on={flash > 0 || undefined} aria-hidden="true" />
        <span className="ssl-thumb" aria-hidden="true" />
      </div>

      <div className="ssl-status" id={`${id}-status`}>
        <span className="ssl-dot" aria-hidden="true" />
        {readout}
      </div>
    </li>
  )
}

export default function Prototype() {
  const reduced = usePrefersReducedMotion()
  const [live, setLive] = useState('')

  return (
    <div className="ssl">
      <div className="ssl-card">
        <div className="ssl-head">
          <p className="ssl-eyebrow">Billing · Limits</p>
          <h2 className="ssl-title">Usage limits</h2>
        </div>
        <ul className="ssl-list">
          <SyncSliderRow
            label="Daily spend limit"
            description="API usage stops for the day at this amount."
            min={0}
            max={1000}
            step={10}
            initial={200}
            cap={500}
            format={(v) => `$${v}`}
            refuse={(v) => (v > 500 ? 'Your plan caps daily spend at $500.' : null)}
            reduced={reduced}
            announce={setLive}
          />
          <SyncSliderRow
            label="Session timeout"
            description="Sign members out after this much idle time."
            min={5}
            max={120}
            step={5}
            initial={30}
            format={(v) => `${v} min`}
            reduced={reduced}
            announce={setLive}
          />
        </ul>
      </div>
      <p className="ssl-hint" aria-hidden="true">
        drag, tap the track, or use arrow keys · try above $500
      </p>
      <p className="ssl-sr" role="status">
        {live}
      </p>
    </div>
  )
}
