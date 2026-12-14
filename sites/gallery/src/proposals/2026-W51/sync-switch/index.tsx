import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import './styles.css'

// Track 56 x 32, radius 16; thumb 26, radius 13, inset 3 (16 = 13 + 3).
const W = 56
const PAD = 3
const THUMB = 26
const TRAVEL = W - THUMB - PAD * 2
// Light approaches the thumb on an exponential: fast at first, then easing in
// behind it for as long as the request is out. It never reaches the thumb on
// its own; only the server's answer closes the gap.
const TAU = 420

type Phase = 'idle' | 'pending' | 'saved' | 'failed'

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

interface Network {
  slow: boolean
  takeFailure: () => boolean
}

interface RowProps {
  label: string
  description: string
  initial: boolean
  network: Network
  reduced: boolean
  announce: (text: string) => void
}

function SyncRow({ label, description, initial, network, reduced, announce }: RowProps) {
  const id = useId()
  const [value, setValue] = useState(initial)
  const [phase, setPhase] = useState<Phase>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [edge, setEdge] = useState(initial ? W : 0)
  const [settling, setSettling] = useState(true)
  const [latch, setLatch] = useState(0)
  const [flash, setFlash] = useState(0)
  const committed = useRef(initial)
  const edgeRef = useRef(edge)
  const request = useRef(0)
  const intended = useRef(initial)

  useEffect(() => () => void request.current++, [])

  const setEdgeBoth = (e: number) => {
    edgeRef.current = e
    setEdge(e)
  }

  const toggle = (next: boolean) => {
    const rid = ++request.current
    intended.current = next
    setValue(next)
    setPhase('pending')
    setElapsed(0)
    announce(`${label}: saving`)

    const from = edgeRef.current
    // Just behind the thumb's trailing side: its left side when it moved on,
    // its right side when it moved off.
    const goal = next ? PAD + TRAVEL - 4 : PAD + THUMB + 4
    const latency = (network.slow ? 2400 : 850) + Math.random() * 250
    const fail = network.takeFailure()
    const t0 = performance.now()

    if (reduced) {
      // No travel: the light sits at its final place, dimmed until confirmed.
      setSettling(true)
      setEdgeBoth(next ? W : 0)
    } else {
      setSettling(false)
    }

    const tick = () => {
      if (request.current !== rid) return
      const t = performance.now() - t0
      setElapsed(Math.min(t, latency))
      if (!reduced) setEdgeBoth(from + (goal - from) * (1 - Math.exp(-t / TAU)))
      if (t < latency) {
        requestAnimationFrame(tick)
        return
      }
      setSettling(true)
      if (fail) {
        const back = committed.current
        setValue(back)
        setEdgeBoth(back ? W : 0)
        setPhase('failed')
        setFlash((n) => n + 1)
        announce(`${label}: couldn't save, turned back ${back ? 'on' : 'off'}`)
        return
      }
      committed.current = next
      setEdgeBoth(next ? W : 0)
      setPhase('saved')
      setLatch((n) => n + 1)
      announce(`${label}: saved, ${next ? 'on' : 'off'}`)
      window.setTimeout(() => {
        if (request.current === rid) setPhase('idle')
      }, 2600)
    }
    requestAnimationFrame(tick)
  }

  const status =
    phase === 'pending'
      ? `Saving · ${(elapsed / 1000).toFixed(1)}s`
      : phase === 'saved'
        ? `Saved in ${Math.round(elapsed)}ms`
        : phase === 'failed'
          ? 'Couldn’t save · reverted'
          : ''

  return (
    <li className={`ss-row is-${phase}`}>
      <div className="ss-text">
        <span className="ss-label" id={`${id}-label`}>
          {label}
        </span>
        <span className="ss-desc" id={`${id}-desc`}>
          {description}
        </span>
        <span className="ss-status-wrap">
          <span className="ss-status">
            <span>{status || ' '}</span>
            {phase === 'failed' && (
              <button type="button" className="ss-retry" onClick={() => toggle(intended.current)}>
                Retry
              </button>
            )}
          </span>
        </span>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-busy={phase === 'pending' || undefined}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-desc`}
        className={`ss-switch${value ? ' is-on' : ''}${settling ? ' is-settling' : ''}`}
        onClick={() => toggle(!value)}
        style={{ '--ss-edge': `${edge}px` } as CSSProperties}
      >
        <span className="ss-track" aria-hidden="true">
          <span className="ss-fill" />
          <span className="ss-edge" />
          {flash > 0 && <span key={flash} className="ss-flash" />}
        </span>
        <span className="ss-thumb" aria-hidden="true">
          {latch > 0 && value && <span key={latch} className="ss-latch" />}
        </span>
      </button>
    </li>
  )
}

const ROWS = [
  { label: 'Weekly digest', description: 'A summary of activity every Monday', initial: true },
  { label: 'Login alerts', description: 'Email me when a new device signs in', initial: false },
  { label: 'Public profile', description: 'Anyone with the link can see your work', initial: false },
]

export default function SyncSwitch() {
  const reduced = usePrefersReducedMotion()
  const [slow, setSlow] = useState(false)
  const [failNext, setFailNext] = useState(false)
  const failRef = useRef(failNext)
  failRef.current = failNext
  const [message, setMessage] = useState('')

  const network: Network = {
    slow,
    takeFailure: () => {
      if (!failRef.current) return false
      failRef.current = false
      setFailNext(false)
      return true
    },
  }

  return (
    <div className="ss">
      <div className="ss-card">
        <header className="ss-head">
          <p className="ss-eyebrow">Settings</p>
          <h2 className="ss-title">Notifications and privacy</h2>
        </header>
        <ul className="ss-list">
          {ROWS.map((r) => (
            <SyncRow key={r.label} {...r} network={network} reduced={reduced} announce={setMessage} />
          ))}
        </ul>
      </div>

      <div className="ss-controls">
        <label className="ss-toggle">
          <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} />
          <span>Slow network</span>
        </label>
        <label className="ss-toggle">
          <input type="checkbox" checked={failNext} onChange={(e) => setFailNext(e.target.checked)} />
          <span>Fail the next save</span>
        </label>
      </div>
      <p className="ss-hint">
        Tap a switch, or Tab to it and press Space. Turn on “Fail the next save” to see the rollback.
      </p>

      <div role="status" className="ss-sr">
        {message}
      </div>
    </div>
  )
}
