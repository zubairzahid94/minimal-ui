import { useEffect, useId, useMemo, useRef, useState } from 'react'
import './styles.css'

// Dial geometry, in SVG units. Angles are degrees clockwise from 12 o'clock.
const CX = 120
const CY = 120
const SWEEP = 120 // the scale runs from -SWEEP to +SWEEP
const MAX_BITS = 100
// The needle rests on stop pins just outside the scale, like a real gauge.
const PIN_MIN = -SWEEP - 2
const PIN_MAX = SWEEP + 2

// Needle ballistics: a damped spring. Slightly underdamped, so a big jump
// overshoots and settles the way a physical needle does.
const STIFFNESS = 220
const DAMPING = 2 * 0.5 * Math.sqrt(STIFFNESS)
const PIN_RESTITUTION = 0.35

const BANDS = [
  { id: 'weak', label: 'Weak', from: 0, to: 36 },
  { id: 'fair', label: 'Fair', from: 36, to: 60 },
  { id: 'strong', label: 'Strong', from: 60, to: MAX_BITS },
] as const

const COMMON = ['password', '123456', '12345678', 'qwerty', 'letmein', 'admin', 'welcome', 'iloveyou']

function analyze(pw: string) {
  if (!pw) return { bits: 0, pool: 0 }
  let pool = 0
  if (/[a-z]/.test(pw)) pool += 26
  if (/[A-Z]/.test(pw)) pool += 26
  if (/[0-9]/.test(pw)) pool += 10
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 33
  // Repeated characters add little: weight length by how varied it is.
  const variety = new Set(pw).size / pw.length
  let bits = Math.log2(pool) * pw.length * (0.4 + 0.6 * variety)
  if (COMMON.some((c) => pw.toLowerCase().includes(c))) bits = Math.min(bits, 12)
  return { bits, pool }
}

function bandFor(bits: number) {
  return BANDS.find((b) => bits < b.to) ?? BANDS[BANDS.length - 1]
}

function angleFor(bits: number) {
  return -SWEEP + (Math.min(bits, MAX_BITS) / MAX_BITS) * SWEEP * 2
}

function polar(angle: number, r: number) {
  const rad = (angle * Math.PI) / 180
  return [CX + r * Math.sin(rad), CY - r * Math.cos(rad)] as const
}

function arc(fromBits: number, toBits: number, r: number) {
  const [x1, y1] = polar(angleFor(fromBits), r)
  const [x2, y2] = polar(angleFor(toBits), r)
  const large = angleFor(toBits) - angleFor(fromBits) > 180 ? 1 : 0
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`
}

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

export default function PressureGauge() {
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const reduced = usePrefersReducedMotion()
  const inputId = useId()

  const { bits, pool } = useMemo(() => analyze(password), [password])
  const band = bandFor(bits)
  const target = password ? angleFor(bits) : PIN_MIN

  const needleRef = useRef<SVGGElement>(null)
  const physics = useRef({ angle: PIN_MIN, velocity: 0, target: PIN_MIN, frame: 0, last: 0 })

  useEffect(() => {
    const p = physics.current
    p.target = target

    const paint = () => needleRef.current?.setAttribute('transform', `rotate(${p.angle} ${CX} ${CY})`)

    if (reduced) {
      cancelAnimationFrame(p.frame)
      p.frame = 0
      p.angle = target
      p.velocity = 0
      paint()
      return
    }

    // The loop sleeps when the needle settles and wakes on a new target.
    if (p.frame) return
    p.last = performance.now()
    const step = (now: number) => {
      const dt = Math.min((now - p.last) / 1000, 1 / 30)
      p.last = now
      const accel = -STIFFNESS * (p.angle - p.target) - DAMPING * p.velocity
      p.velocity += accel * dt
      p.angle += p.velocity * dt
      if (p.angle < PIN_MIN) {
        p.angle = PIN_MIN
        p.velocity = -p.velocity * PIN_RESTITUTION
      } else if (p.angle > PIN_MAX) {
        p.angle = PIN_MAX
        p.velocity = -p.velocity * PIN_RESTITUTION
      }
      paint()
      if (Math.abs(p.angle - p.target) < 0.05 && Math.abs(p.velocity) < 0.05) {
        p.angle = p.target
        paint()
        p.frame = 0
        return
      }
      p.frame = requestAnimationFrame(step)
    }
    p.frame = requestAnimationFrame(step)
  }, [target, reduced])

  useEffect(() => () => cancelAnimationFrame(physics.current.frame), [])

  const ticks = []
  for (let b = 0; b <= MAX_BITS; b += 5) {
    const major = b % 20 === 0
    const [x1, y1] = polar(angleFor(b), 92)
    const [x2, y2] = polar(angleFor(b), major ? 80 : 86)
    ticks.push(<line key={b} x1={x1} y1={y1} x2={x2} y2={y2} className={major ? 'pg-tick major' : 'pg-tick'} />)
    if (major) {
      const [lx, ly] = polar(angleFor(b), 68)
      ticks.push(
        <text key={`l${b}`} x={lx} y={ly} className="pg-tick-label" textAnchor="middle" dominantBaseline="central">
          {b}
        </text>,
      )
    }
  }
  const [pinAx, pinAy] = polar(PIN_MIN - 3, 84)
  const [pinBx, pinBy] = polar(PIN_MAX + 3, 84)

  const valueText = password ? `${band.label}, ${Math.round(bits)} bits of entropy` : 'No password entered'

  return (
    <div className="pg" data-band={password ? band.id : 'empty'}>
      <div className="pg-field">
        <label htmlFor={inputId}>Password</label>
        <div className="pg-input-row">
          <input
            id={inputId}
            type={visible ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            spellCheck={false}
          />
          <button type="button" aria-pressed={visible} onClick={() => setVisible((v) => !v)}>
            {visible ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>

      <div
        className="pg-gauge"
        role="meter"
        aria-label="Password strength"
        aria-valuemin={0}
        aria-valuemax={MAX_BITS}
        aria-valuenow={Math.round(Math.min(bits, MAX_BITS))}
        aria-valuetext={valueText}
      >
        <svg viewBox="0 0 240 190" aria-hidden="true">
          <circle cx={CX} cy={CY} r={112} className="pg-face" />
          {BANDS.map((b) => (
            <path key={b.id} d={arc(b.from, b.to, 99)} className={`pg-zone pg-zone-${b.id}`} />
          ))}
          {ticks}
          <circle cx={pinAx} cy={pinAy} r={2.5} className="pg-pin" />
          <circle cx={pinBx} cy={pinBy} r={2.5} className="pg-pin" />
          <text x={CX} y={CY + 58} className="pg-face-label" textAnchor="middle">
            BITS OF ENTROPY
          </text>
          <g ref={needleRef} transform={`rotate(${PIN_MIN} ${CX} ${CY})`}>
            <line x1={CX} y1={CY + 16} x2={CX} y2={CY - 88} className="pg-needle" />
          </g>
          <circle cx={CX} cy={CY} r={7} className="pg-hub" />
          <circle cx={CX} cy={CY} r={2} className="pg-hub-cap" />
        </svg>
      </div>

      <dl className="pg-readouts">
        <div>
          <dt>Bits</dt>
          <dd>{Math.round(bits)}</dd>
        </div>
        <div>
          <dt>Pool</dt>
          <dd>{pool}</dd>
        </div>
        <div>
          <dt>Length</dt>
          <dd>{password.length}</dd>
        </div>
        <div>
          <dt>Rating</dt>
          <dd className="pg-rating">{password ? band.label : '--'}</dd>
        </div>
      </dl>

      {/* Rendered empty first, so band changes announce; keystrokes alone do not. */}
      <p className="pg-sr-only" role="status">
        {password ? `Strength: ${band.label}` : ''}
      </p>
    </div>
  )
}
