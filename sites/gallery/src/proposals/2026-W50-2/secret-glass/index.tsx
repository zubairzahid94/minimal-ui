import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import './styles.css'

// A made-up key in no real provider's format, so secret scanners ignore it.
const SECRET = 'demo_live_PqT8nE7hR2xKv0aWm4LcY9dZb3Fg6Hj1Ns5Qu8Ve2'
const HIDE_MS = 15000
const REVEAL_MS = 480
const HIDE_FAST_MS = 260
const FEATHER = 14 // px of soft edge on the clear area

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

// Placeholder characters of the same shape, so the blurred glass looks like
// text without the real secret ever being in the page while hidden.
function decoy(s: string) {
  const pool = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ0123456789'
  let seed = 7
  return s
    .split('')
    .map((ch, i) => {
      if (i < 10) return ch // the demo_live_ prefix is not secret
      seed = (seed * 9301 + 49297) % 233280
      return pool[seed % pool.length]
    })
    .join('')
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

type Phase = 'hidden' | 'revealing' | 'shown' | 'hiding'

export default function SecretGlass() {
  const reduced = usePrefersReducedMotion()
  const fieldRef = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const [phase, setPhase] = useState<Phase>('hidden')
  const [clear, setClear] = useState({ x: 0, y: 0, r: 0 }) // the wiped area
  const clearRef = useRef(clear)
  const [left, setLeft] = useState(HIDE_MS)
  const paused = useRef(false)
  const [copied, setCopied] = useState(false)
  const [sweep, setSweep] = useState(0)
  const [announce, setAnnounce] = useState('')
  const fake = useMemo(() => decoy(SECRET), [])

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const setC = (c: { x: number; y: number; r: number }) => {
    clearRef.current = c
    setClear(c)
  }

  const farthest = (x: number, y: number) => {
    const el = fieldRef.current!
    const w = el.clientWidth
    const h = el.clientHeight
    return Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y)) + FEATHER
  }

  // The frost grows back over HIDE_MS: the clear area shrinks toward the
  // point it was wiped from. Hovering or pressing the field holds it.
  const countdown = (from: number) => {
    cancelAnimationFrame(frame.current)
    setPhase('shown')
    const full = farthest(clearRef.current.x, clearRef.current.y)
    let remaining = from
    let last = performance.now()
    const step = (now: number) => {
      const dt = now - last
      last = now
      if (!paused.current) remaining = Math.max(0, remaining - dt)
      setLeft(remaining)
      if (!reduced) setC({ ...clearRef.current, r: full * (remaining / HIDE_MS) })
      if (remaining <= 0) {
        setC({ ...clearRef.current, r: 0 })
        setPhase('hidden')
        setAnnounce('Key hidden')
        return
      }
      frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  const reveal = (x: number, y: number) => {
    cancelAnimationFrame(frame.current)
    const full = farthest(x, y)
    setAnnounce(`Key revealed. Hides in ${HIDE_MS / 1000} seconds.`)
    setLeft(HIDE_MS)
    if (reduced) {
      setC({ x, y, r: full })
      countdown(HIDE_MS)
      return
    }
    setPhase('revealing')
    const start = performance.now()
    const r0 = clearRef.current.r
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / REVEAL_MS)
      setC({ x, y, r: r0 + (full - r0) * easeOut(t) })
      if (t < 1) frame.current = requestAnimationFrame(step)
      else countdown(HIDE_MS)
    }
    frame.current = requestAnimationFrame(step)
  }

  const hide = () => {
    cancelAnimationFrame(frame.current)
    setAnnounce('Key hidden')
    if (reduced) {
      setC({ ...clearRef.current, r: 0 })
      setPhase('hidden')
      return
    }
    setPhase('hiding')
    const start = performance.now()
    const r0 = clearRef.current.r
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / HIDE_FAST_MS)
      setC({ ...clearRef.current, r: r0 * (1 - easeOut(t)) })
      if (t < 1) frame.current = requestAnimationFrame(step)
      else setPhase('hidden')
    }
    frame.current = requestAnimationFrame(step)
  }

  const isOpen = phase === 'revealing' || phase === 'shown'

  const onFieldPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    paused.current = true
    if (isOpen) return
    const rect = e.currentTarget.getBoundingClientRect()
    reveal(e.clientX - rect.left, e.clientY - rect.top)
  }

  const onToggle = () => {
    if (isOpen) return hide()
    const el = fieldRef.current!
    reveal(24, el.clientHeight / 2) // from the start of the key
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SECRET)
    } catch {
      // Clipboard can be blocked (insecure context, permissions); the
      // prototype still shows the copied state.
    }
    setCopied(true)
    setSweep((n) => n + 1)
    setAnnounce('Key copied to clipboard')
    window.setTimeout(() => setCopied(false), 1600)
  }

  // The real key is in the page only while some of the glass is clear.
  const showReal = phase !== 'hidden'
  const seconds = Math.ceil(left / 1000)

  return (
    <div className={`sg${reduced ? ' sg-reduced' : ''}`}>
      <div className="sg-card">
        <div className="sg-row">
          <div>
            <p className="sg-name" id="sg-name">
              Production secret key
            </p>
            <p className="sg-meta">Created Nov 14 · last used 2 min ago</p>
          </div>
          <span className="sg-env">live</span>
        </div>

        <div
          ref={fieldRef}
          className={`sg-field is-${phase}`}
          onPointerDown={onFieldPointerDown}
          onPointerUp={() => (paused.current = false)}
          onPointerEnter={(e) => e.pointerType === 'mouse' && (paused.current = true)}
          onPointerLeave={() => (paused.current = false)}
          style={
            {
              '--sg-x': `${clear.x}px`,
              '--sg-y': `${clear.y}px`,
              '--sg-r': `${clear.r}px`,
            } as CSSProperties
          }
        >
          <code className="sg-value" aria-labelledby="sg-name">
            {showReal ? (
              SECRET
            ) : (
              <>
                <span aria-hidden="true">{fake}</span>
                <span className="sg-sr">Hidden</span>
              </>
            )}
          </code>
          <div className="sg-frost" aria-hidden="true" />
          <div className="sg-sweep" key={sweep} data-run={sweep > 0 || undefined} aria-hidden="true" />
          {phase === 'hidden' && (
            <span className="sg-tap" aria-hidden="true">
              Tap to reveal
            </span>
          )}
        </div>

        <div className="sg-actions">
          <button type="button" className="sg-btn" aria-pressed={isOpen} onClick={onToggle}>
            {isOpen ? 'Hide' : 'Reveal'}
          </button>
          <button type="button" className="sg-btn sg-icon-btn" onClick={copy} aria-label={copied ? 'Copied' : 'Copy key'}>
            <span className={`sg-icon${copied ? ' is-out' : ''}`}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <rect x="5.5" y="5.5" width="8" height="8" rx="2" />
                <path d="M10.5 3.5v-.5a1.5 1.5 0 0 0-1.5-1.5h-5A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" />
              </svg>
            </span>
            <span className={`sg-icon${copied ? '' : ' is-out'}`}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
            </span>
          </button>
          <span className={`sg-timer${phase === 'shown' ? ' is-on' : ''}`} aria-hidden="true">
            hides in {seconds}s
          </span>
        </div>
      </div>

      <p className="sg-hint">
        Tap the glass where you want it to clear. Watch the frost creep back; hover or hold the field to stop the clock.
      </p>

      <div role="status" className="sg-sr">
        {announce}
      </div>
    </div>
  )
}
