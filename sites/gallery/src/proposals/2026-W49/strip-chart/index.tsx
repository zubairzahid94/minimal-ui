import { useEffect, useRef, useState } from 'react'
import './styles.css'

const HEIGHT = 200
const PAD_Y = 14
const PEN_INSET = 44 // pen distance from the right edge; paper ahead of it is blank
const LABEL_W = 34
const RANGE = 400 // full scale, req/s
const PX_PER_MM = 2
const FEEDS = [10, 25, 50] as const // chart speed, mm/s
type Feed = (typeof FEEDS)[number]

// Pen carriage: a damped spring chasing the signal, like a servo-driven pen.
const PEN_K = 160
const PEN_C = 2 * 0.75 * Math.sqrt(PEN_K)

interface Point {
  at: number // paper position (px) when inked
  y: number
  value: number
  t: number // ms timestamp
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

function gaussian() {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random())
}

export default function StripChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const valueRef = useRef<HTMLSpanElement>(null)
  const probeRef = useRef<HTMLSpanElement>(null)
  const [paused, setPaused] = useState(false)
  const [feed, setFeed] = useState<Feed>(25)
  const reduced = usePrefersReducedMotion()

  // Everything the frame loop touches lives in one mutable ref, so the loop
  // never re-renders React.
  const sim = useRef({
    paper: 0,
    pendingPaper: 0,
    lastStep: 0,
    trace: [] as Point[],
    penY: HEIGHT / 2,
    penV: 0,
    base: 120,
    spike: 0,
    nextSample: 0,
    value: 120,
    hoverX: null as number | null,
    width: 0,
    paused: false,
    feed: 25 as Feed,
    reduced: false,
  })
  sim.current.paused = paused
  sim.current.feed = feed
  sim.current.reduced = reduced

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const s = sim.current

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      s.width = canvas.clientWidth
      canvas.width = Math.round(s.width * dpr)
      canvas.height = Math.round(HEIGHT * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const yFor = (v: number) => PAD_Y + (1 - v / RANGE) * (HEIGHT - PAD_Y * 2)
    let frame = 0
    let last = performance.now()
    let lastReadout = 0

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now

      // First paint: the recorder has been running, so ink the paper behind
      // the pen with history instead of starting blank.
      if (!s.trace.length && s.width > 0) {
        const pxPerSec = s.feed * PX_PER_MM
        let v = s.base
        for (let at = -(s.width - PEN_INSET); at < 0; at += 2) {
          v += (120 - v) * 0.03 + gaussian() * 4
          s.trace.push({ at, y: yFor(v), value: v, t: now + (at / pxPerSec) * 1000 })
        }
        s.base = v
        s.penY = yFor(v)
      }

      // Signal: a mean-reverting random walk sampled every 250ms, plus any
      // injected spike decaying away.
      if (now >= s.nextSample) {
        s.base += (120 - s.base) * 0.12 + gaussian() * 16
        s.nextSample = now + 250
      }
      s.spike *= Math.exp(-dt * 1.4)
      s.value = Math.max(0, Math.min(RANGE, s.base + s.spike))

      // Pen follows the signal on its spring, or jumps under reduced motion.
      const target = yFor(s.value)
      if (s.reduced) {
        s.penY = target
        s.penV = 0
      } else {
        s.penV += (-PEN_K * (s.penY - target) - PEN_C * s.penV) * dt
        s.penY += s.penV * dt
      }

      // Paper feed. Reduced motion advances it in one-second steps instead of
      // a continuous scroll.
      if (!s.paused) {
        const advance = s.feed * PX_PER_MM * dt
        if (s.reduced) {
          s.pendingPaper += advance
          if (now - s.lastStep >= 1000) {
            s.paper += s.pendingPaper
            s.pendingPaper = 0
            s.lastStep = now
          }
        } else {
          s.paper += advance
        }
      }

      // Ink keeps flowing while paused: the pen scribbles in place.
      s.trace.push({ at: s.paper, y: s.penY, value: s.value, t: now })
      const penX = s.width - PEN_INSET
      while (s.trace.length && s.paper - s.trace[0].at > penX) s.trace.shift()

      draw(ctx, s, penX, yFor, now)

      if (now - lastReadout > 120 && valueRef.current) {
        valueRef.current.textContent = String(Math.round(s.value))
        lastReadout = now
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
    }
  }, [])

  const draw = (
    ctx: CanvasRenderingContext2D,
    s: typeof sim.current,
    penX: number,
    yFor: (v: number) => number,
    now: number,
  ) => {
    const w = s.width
    const styles = getComputedStyle(ctx.canvas)
    const ink = styles.getPropertyValue('--sc-ink').trim() || '#3f9fb0'
    ctx.clearRect(0, 0, w, HEIGHT)

    // Horizontal grid: fixed to the instrument.
    for (let v = 0; v <= RANGE; v += 50) {
      const y = Math.round(yFor(v)) + 0.5
      ctx.strokeStyle = v % 100 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.04)'
      ctx.beginPath()
      ctx.moveTo(LABEL_W, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }

    // Vertical grid: printed on the paper, so it travels with it.
    const minor = 5 * PX_PER_MM
    let c = Math.ceil((s.paper - penX) / minor) * minor
    for (; ; c += minor) {
      const x = penX - (s.paper - c)
      if (x > w) break
      if (x < LABEL_W) continue
      const major = Math.round(c / minor) % 5 === 0
      ctx.strokeStyle = major ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.035)'
      ctx.beginPath()
      ctx.moveTo(Math.round(x) + 0.5, PAD_Y)
      ctx.lineTo(Math.round(x) + 0.5, HEIGHT - PAD_Y)
      ctx.stroke()
    }

    // Blank paper ahead of the pen.
    ctx.fillStyle = 'rgba(10,10,10,0.55)'
    ctx.fillRect(penX, 0, w - penX, HEIGHT)

    // Scale labels.
    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.font = '10px "Roboto Mono", monospace'
    ctx.textBaseline = 'middle'
    for (let v = 0; v <= RANGE; v += 100) ctx.fillText(String(v), 4, yFor(v))

    // The trace.
    ctx.save()
    ctx.beginPath()
    ctx.rect(LABEL_W, 0, w - LABEL_W, HEIGHT)
    ctx.clip()
    ctx.strokeStyle = ink
    ctx.lineWidth = 1.5
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.beginPath()
    s.trace.forEach((p, i) => {
      const x = penX - (s.paper - p.at)
      if (i === 0) ctx.moveTo(x, p.y)
      else ctx.lineTo(x, p.y)
    })
    ctx.stroke()
    ctx.restore()

    // Pen carriage: rail, block, nib.
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'
    ctx.setLineDash([2, 3])
    ctx.beginPath()
    ctx.moveTo(penX + 0.5, 4)
    ctx.lineTo(penX + 0.5, HEIGHT - 4)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = '#2a2a2a'
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'
    ctx.beginPath()
    ctx.roundRect(penX + 3, s.penY - 7, 22, 14, 4)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = ink
    ctx.beginPath()
    ctx.arc(penX, s.penY, 2.5, 0, Math.PI * 2)
    ctx.fill()

    // Probe: read any point on the trace.
    if (s.hoverX !== null && s.trace.length) {
      const hx = s.hoverX
      let best = s.trace[0]
      let bestD = Infinity
      for (const p of s.trace) {
        const d = Math.abs(penX - (s.paper - p.at) - hx)
        if (d < bestD) {
          bestD = d
          best = p
        }
      }
      const px = penX - (s.paper - best.at)
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'
      ctx.beginPath()
      ctx.moveTo(Math.round(px) + 0.5, PAD_Y)
      ctx.lineTo(Math.round(px) + 0.5, HEIGHT - PAD_Y)
      ctx.stroke()
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(px, best.y, 3, 0, Math.PI * 2)
      ctx.fill()
      if (probeRef.current) {
        const ago = (now - best.t) / 1000
        probeRef.current.textContent = `${Math.round(best.value)} req/s, ${ago.toFixed(1)}s ago`
      }
    }
  }

  const setHover = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    sim.current.hoverX = e.clientX - rect.left
  }
  const clearHover = () => {
    sim.current.hoverX = null
    if (probeRef.current) probeRef.current.textContent = 'Point at the trace to read it'
  }

  return (
    <div className="sc">
      <div className="sc-head">
        <div className="sc-readout">
          <span className="sc-label">Requests</span>
          <span className="sc-value">
            <span ref={valueRef}>120</span>
            <span className="sc-unit">req/s</span>
          </span>
        </div>
        <span className="sc-probe" ref={probeRef} aria-hidden="true">
          Point at the trace to read it
        </span>
      </div>

      <div className="sc-paper">
        <canvas
          ref={canvasRef}
          style={{ height: HEIGHT }}
          aria-hidden="true"
          onPointerMove={setHover}
          onPointerDown={setHover}
          onPointerLeave={clearHover}
          onPointerCancel={clearHover}
        />
      </div>

      <div className="sc-controls">
        <button type="button" className="sc-btn" data-paused={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? 'Resume feed' : 'Pause feed'}
        </button>
        <button type="button" className="sc-btn" onClick={() => (sim.current.spike += 180 + Math.random() * 60)}>
          Traffic spike
        </button>
        <div className="sc-feed" role="group" aria-label="Chart speed">
          {FEEDS.map((f) => (
            <button key={f} type="button" aria-pressed={f === feed} onClick={() => setFeed(f)}>
              {f}
            </button>
          ))}
          <span className="sc-unit">mm/s</span>
        </div>
      </div>
    </div>
  )
}
