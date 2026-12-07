import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import './styles.css'

const FPS = 24
const TOTAL = 60 * FPS // a one-minute clip
const DEG_PER_FRAME = 15 // jog wheel notch: one turn is 24 frames, one second
const FLYWHEEL_FRICTION = 2.6 // per second, exponential decay of a flick
const SHUTTLE_MAX = 90 // degrees either way, like the hardware
const SHUTTLE_RETURN_TAU = 0.07 // seconds, the return spring
const DETENT = 12 // degrees between shuttle speeds
const SPEEDS = [0, 0.25, 0.5, 1, 2, 4, 8]
const LATCH = [-8, -4, -2, -1, 0, 1, 2, 4, 8]

// Wheel geometry, in the 300 x 300 SVG viewBox.
const C = 150
const RING_OUT = 128
const RING_IN = 94
const WHEEL_R = 86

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

const clampFrame = (f: number) => Math.min(TOTAL - 1, Math.max(0, f))
const wrap180 = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180

function shuttleSpeed(angle: number) {
  const i = Math.min(SPEEDS.length - 1, Math.floor((Math.abs(angle) + DETENT / 2) / DETENT))
  return Math.sign(angle) * SPEEDS[i]
}

function timecode(frame: number) {
  const f = Math.round(frame)
  const s = Math.floor(f / FPS)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(f % FPS)}`
}

function speedLabel(speed: number) {
  if (speed === 0) return 'stopped'
  return `${Math.abs(speed)}x ${speed > 0 ? 'forward' : 'reverse'}`
}

type Grab =
  | { kind: 'jog'; id: number; lastAngle: number; samples: { t: number; a: number }[] }
  | { kind: 'shuttle'; id: number; startAngle: number; startShuttle: number }

export default function JogShuttle() {
  const reduced = usePrefersReducedMotion()
  const reducedRef = useRef(reduced)
  reducedRef.current = reduced

  const svgRef = useRef<SVGSVGElement>(null)
  const sim = useRef({ frame: 312, wheel: 0, wheelVel: 0, shuttle: 0, latch: 0 })
  const grab = useRef<Grab | null>(null)
  const [, force] = useState(0)
  const [announce, setAnnounce] = useState('')
  const lastSpeed = useRef(0)

  // One loop drives everything: the shuttle spring, the flywheel and the
  // playhead. It only re-renders when something on screen changed.
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 30))
      last = now
      const s = sim.current
      const before = `${s.frame}|${s.wheel}|${s.shuttle}`
      const g = grab.current

      if (g?.kind !== 'shuttle' && s.shuttle !== 0) {
        s.shuttle = reducedRef.current ? 0 : s.shuttle * Math.exp(-dt / SHUTTLE_RETURN_TAU)
        if (Math.abs(s.shuttle) < 0.5) s.shuttle = 0
      }

      const twisted = shuttleSpeed(s.shuttle)
      const speed = twisted !== 0 ? twisted : s.latch
      if (speed !== 0) s.frame = clampFrame(s.frame + speed * FPS * dt)

      if (g?.kind !== 'jog' && s.wheelVel !== 0) {
        s.wheel += s.wheelVel * dt
        s.frame = clampFrame(s.frame + (s.wheelVel * dt) / DEG_PER_FRAME)
        s.wheelVel *= Math.exp(-FLYWHEEL_FRICTION * dt)
        if (Math.abs(s.wheelVel) < 30 || s.frame === 0 || s.frame === TOTAL - 1) s.wheelVel = 0
      }

      // When nothing is moving the playhead, it rests on a whole frame.
      const moving = speed !== 0 || s.wheelVel !== 0 || g?.kind === 'jog'
      if (!moving) s.frame = Math.round(s.frame)
      if ((s.frame === 0 || s.frame === TOTAL - 1) && s.latch !== 0) s.latch = 0

      if (speed !== lastSpeed.current) {
        lastSpeed.current = speed
        setAnnounce(speed === 0 ? `Stopped at ${timecode(s.frame)}` : `Shuttle ${speedLabel(speed)}`)
      }

      if (`${s.frame}|${s.wheel}|${s.shuttle}` !== before) force((n) => n + 1)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const pointerPolar = (e: PointerEvent) => {
    const rect = svgRef.current!.getBoundingClientRect()
    const scale = 300 / rect.width
    const x = (e.clientX - rect.left) * scale - C
    const y = (e.clientY - rect.top) * scale - C
    return { r: Math.hypot(x, y), a: (Math.atan2(y, x) * 180) / Math.PI }
  }

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if (grab.current) return // a second finger does nothing
    const { r, a } = pointerPolar(e)
    if (r > RING_OUT + 14) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const s = sim.current
    if (r >= RING_IN - 2) {
      s.latch = 0
      grab.current = { kind: 'shuttle', id: e.pointerId, startAngle: a, startShuttle: s.shuttle }
    } else {
      s.wheelVel = 0
      s.latch = 0
      grab.current = { kind: 'jog', id: e.pointerId, lastAngle: a, samples: [{ t: e.timeStamp, a: s.wheel }] }
    }
  }

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const g = grab.current
    if (!g || g.id !== e.pointerId) return
    const { a } = pointerPolar(e)
    const s = sim.current
    if (g.kind === 'jog') {
      const d = wrap180(a - g.lastAngle)
      g.lastAngle = a
      s.wheel += d
      s.frame = clampFrame(s.frame + d / DEG_PER_FRAME)
      g.samples.push({ t: e.timeStamp, a: s.wheel })
      while (g.samples.length > 2 && e.timeStamp - g.samples[0].t > 80) g.samples.shift()
    } else {
      let next = g.startShuttle + wrap180(a - g.startAngle)
      // The spring gets stiffer at the end stop instead of hitting a wall.
      if (Math.abs(next) > SHUTTLE_MAX) next = Math.sign(next) * (SHUTTLE_MAX + (Math.abs(next) - SHUTTLE_MAX) * 0.15)
      s.shuttle = next
    }
  }

  const onPointerUp = (e: PointerEvent<SVGSVGElement>) => {
    const g = grab.current
    if (!g || g.id !== e.pointerId) return
    grab.current = null
    if (g.kind === 'jog' && !reducedRef.current) {
      const first = g.samples[0]
      const last = g.samples[g.samples.length - 1]
      const dt = (last.t - first.t) / 1000
      const v = dt > 0 ? (last.a - first.a) / dt : 0
      if (Math.abs(v) > 120) sim.current.wheelVel = v
    }
  }

  const nudge = (frames: number) => {
    const s = sim.current
    s.wheelVel = 0
    s.latch = 0
    const target = clampFrame(Math.round(s.frame) + frames)
    s.wheel += (target - Math.round(s.frame)) * DEG_PER_FRAME
    s.frame = target
    force((n) => n + 1)
    setAnnounce(timecode(target))
  }

  const setLatch = (speed: number) => {
    sim.current.latch = speed
    sim.current.wheelVel = 0
  }

  // J, K, L as in every editor: L steps forward speed up, J steps reverse,
  // K stops.
  const stepLatch = (dir: 1 | -1) => {
    const cur = sim.current.latch
    // Pressing L while running in reverse (or J going forward) stops first,
    // as editors do.
    if (cur !== 0 && Math.sign(cur) !== dir) return setLatch(0)
    const i = LATCH.indexOf(cur)
    setLatch(LATCH[Math.min(LATCH.length - 1, Math.max(0, i + dir))])
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = e.key.toLowerCase()
    if (k === 'j') stepLatch(-1)
    else if (k === 'l') stepLatch(1)
    else if (k === 'k' || (k === ' ' && (e.target as HTMLElement).tagName !== 'BUTTON')) setLatch(0)
    else return
    e.preventDefault()
  }

  const onJogKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const big = e.shiftKey ? FPS : 1
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') nudge(big)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') nudge(-big)
    else if (e.key === 'PageUp') nudge(FPS * 10)
    else if (e.key === 'PageDown') nudge(-FPS * 10)
    else if (e.key === 'Home') nudge(-TOTAL)
    else if (e.key === 'End') nudge(TOTAL)
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  const onShuttleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') stepLatch(1)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') stepLatch(-1)
    else if (e.key === 'Home' || e.key === 'Escape') setLatch(0)
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  const onTimelinePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const f = Math.round(((e.clientX - rect.left) / rect.width) * (TOTAL - 1))
    nudge(f - Math.round(sim.current.frame))
  }

  const s = sim.current
  const twisted = shuttleSpeed(s.shuttle)
  const speed = twisted !== 0 ? twisted : s.latch
  const frame = Math.round(s.frame)
  const t = s.frame / (TOTAL - 1)

  // The clip: one day from dawn to dusk, so every frame looks different.
  const sunX = 20 + t * 280
  const sunY = 150 - Math.sin(t * Math.PI) * 120
  const skyL = 18 + Math.sin(t * Math.PI) * 42
  const skyH = 30 + t * 200

  return (
    <div className="js" onKeyDown={onKeyDown}>
      <div className="js-viewer" aria-hidden="true">
        <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
          <rect width="320" height="180" fill={`hsl(${skyH} 45% ${skyL}%)`} />
          <circle cx={sunX} cy={sunY} r="14" fill="hsl(45 95% 70%)" />
          <path d="M0 150 L60 126 L110 140 L170 110 L230 136 L320 118 L320 180 L0 180 Z" fill="hsl(150 18% 12%)" />
          <text x="10" y="170" className="js-viewer-frame">
            {String(frame).padStart(4, '0')}
          </text>
        </svg>
      </div>

      <div className="js-timeline" onPointerDown={onTimelinePointerDown} aria-hidden="true">
        <div className="js-playhead" style={{ left: `${t * 100}%` }} />
      </div>

      <div className="js-readout">
        <span className="js-tc">{timecode(frame)}</span>
        <span className={`js-speed${speed !== 0 ? ' is-running' : ''}`}>
          {speed === 0 ? 'STOP' : `${speed > 0 ? '▶' : '◀'} ${Math.abs(speed)}x`}
        </span>
        <span className="js-meta">
          ring {s.shuttle >= 0 ? '+' : '−'}
          {Math.abs(Math.round(s.shuttle)).toString().padStart(2, '0')}°
        </span>
      </div>

      <div className="js-dial-wrap">
        <svg
          ref={svgRef}
          className="js-dial"
          viewBox="0 0 300 300"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-hidden="true"
        >
          {/* Fixed bezel: the speed scale the ring's index points at. */}
          {SPEEDS.slice(1).flatMap((sp, i) =>
            [1, -1].map((dir) => {
              const deg = -90 + dir * (i + 1) * DETENT
              const rad = (deg * Math.PI) / 180
              const r1 = RING_OUT + 4
              const r2 = RING_OUT + (sp >= 1 ? 12 : 8)
              const active = Math.sign(speed) === dir && Math.abs(speed) === sp && twisted !== 0
              return (
                <g key={`${sp}${dir}`} className={active ? 'is-on' : undefined}>
                  <line
                    className="js-tick"
                    x1={C + Math.cos(rad) * r1}
                    y1={C + Math.sin(rad) * r1}
                    x2={C + Math.cos(rad) * r2}
                    y2={C + Math.sin(rad) * r2}
                  />
                  {sp >= 1 && (
                    <text className="js-scale" x={C + Math.cos(rad) * (RING_OUT + 19)} y={C + Math.sin(rad) * (RING_OUT + 19)}>
                      {sp}
                    </text>
                  )}
                </g>
              )
            }),
          )}
          <line className="js-tick js-tick-zero" x1={C} y1={C - RING_OUT - 4} x2={C} y2={C - RING_OUT - 14} />

          {/* Shuttle ring, rotated by the spring. */}
          <g transform={`rotate(${s.shuttle} ${C} ${C})`}>
            <circle className="js-ring" cx={C} cy={C} r={(RING_OUT + RING_IN) / 2} strokeWidth={RING_OUT - RING_IN} />
            {Array.from({ length: 36 }, (_, i) => {
              const rad = (i * 10 * Math.PI) / 180
              return (
                <line
                  key={i}
                  className="js-grip"
                  x1={C + Math.cos(rad) * (RING_IN + 6)}
                  y1={C + Math.sin(rad) * (RING_IN + 6)}
                  x2={C + Math.cos(rad) * (RING_OUT - 6)}
                  y2={C + Math.sin(rad) * (RING_OUT - 6)}
                />
              )
            })}
            <path className="js-index" d={`M${C} ${C - RING_OUT + 2} l-6 10 h12 Z`} />
          </g>

          {/* Jog wheel, a flywheel with a finger dimple. */}
          <g transform={`rotate(${s.wheel} ${C} ${C})`}>
            <circle className="js-wheel" cx={C} cy={C} r={WHEEL_R} />
            {Array.from({ length: 24 }, (_, i) => {
              const rad = (i * DEG_PER_FRAME * Math.PI) / 180
              return (
                <line
                  key={i}
                  className="js-notch"
                  x1={C + Math.cos(rad) * (WHEEL_R - 4)}
                  y1={C + Math.sin(rad) * (WHEEL_R - 4)}
                  x2={C + Math.cos(rad) * (WHEEL_R - 10)}
                  y2={C + Math.sin(rad) * (WHEEL_R - 10)}
                />
              )
            })}
            <circle className="js-dimple" cx={C} cy={C - WHEEL_R + 30} r="13" />
          </g>
        </svg>

        {/* Focus targets laid over the two parts of the dial. */}
        <div
          id="js-shuttle"
          className="js-focus js-focus-ring"
          role="slider"
          tabIndex={0}
          aria-label="Shuttle speed"
          aria-valuemin={-8}
          aria-valuemax={8}
          aria-valuenow={speed}
          aria-valuetext={speedLabel(speed)}
          onKeyDown={onShuttleKey}
        />
        <div
          id="js-jog"
          className="js-focus js-focus-wheel"
          role="slider"
          tabIndex={0}
          aria-label="Playhead"
          aria-valuemin={0}
          aria-valuemax={TOTAL - 1}
          aria-valuenow={frame}
          aria-valuetext={`${timecode(frame)}, frame ${frame}`}
          onKeyDown={onJogKey}
        />
      </div>

      <div className="js-buttons">
        <button type="button" onClick={() => nudge(-1)} aria-label="Back one frame">
          −1f
        </button>
        <button type="button" onClick={() => stepLatch(-1)} aria-label="Reverse faster (J)">
          J
        </button>
        <button type="button" onClick={() => setLatch(0)} aria-label="Stop (K)">
          K
        </button>
        <button type="button" onClick={() => stepLatch(1)} aria-label="Forward faster (L)">
          L
        </button>
        <button type="button" onClick={() => nudge(1)} aria-label="Forward one frame">
          +1f
        </button>
      </div>

      <p className="js-hint">
        Inner wheel: turn or flick, one frame per notch. Outer ring: twist and hold, let go and it springs home. Keys: arrows
        step frames, J K L shuttle.
      </p>

      <div role="status" className="js-sr">
        {announce}
      </div>
    </div>
  )
}
