import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import './styles.css'

interface Pt {
  x: number
  y: number
  w: number
}
type Stroke = Pt[]

// Pen model: width falls as speed rises, eased between samples so the line
// swells and thins smoothly instead of stepping.
const MAX_W = 5.2
const MIN_W = 1
const SPEED_K = 0.7 // px per ms at which width is halved
const EASE = 0.35

const INK = '#eef2ff'
const SCRIPT = "'Snell Roundhand', 'Segoe Script', 'Brush Script MT', 'Apple Chancery', cursive"

function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke) {
  if (s.length === 1) {
    ctx.beginPath()
    ctx.arc(s[0].x, s[0].y, s[0].w / 2, 0, Math.PI * 2)
    ctx.fill()
    return
  }
  for (let i = 1; i < s.length; i++) drawSegment(ctx, s, i)
}

// One smoothed piece: a quadratic from the midpoint before the previous
// sample to the midpoint after it, with that sample as the control.
function drawSegment(ctx: CanvasRenderingContext2D, s: Stroke, i: number) {
  const p0 = s[Math.max(0, i - 2)]
  const p1 = s[i - 1]
  const p2 = s[i]
  const m1 = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 }
  const m2 = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }
  ctx.lineWidth = (p1.w + p2.w) / 2
  ctx.beginPath()
  ctx.moveTo(i < 2 ? p1.x : m1.x, i < 2 ? p1.y : m1.y)
  ctx.quadraticCurveTo(p1.x, p1.y, m2.x, m2.y)
  ctx.stroke()
}

export default function InkField() {
  const [mode, setMode] = useState<'draw' | 'type'>('draw')
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const [typed, setTyped] = useState('')
  const [error, setError] = useState('')
  const [signed, setSigned] = useState<{ url: string; at: string } | null>(null)
  const [message, setMessage] = useState('')
  const [clearing, setClearing] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const live = useRef<{ id: number; stroke: Stroke; last: { x: number; y: number; t: number } } | null>(null)
  const strokesRef = useRef(strokes)
  strokesRef.current = strokes

  const ctx = () => {
    const c = canvasRef.current
    const g = c?.getContext('2d')
    if (!c || !g) return null
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.strokeStyle = INK
    g.fillStyle = INK
    return g
  }

  const redraw = useCallback(() => {
    const c = canvasRef.current
    const g = ctx()
    if (!c || !g) return
    const dpr = window.devicePixelRatio || 1
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, c.width, c.height)
    strokesRef.current.forEach((s) => drawStroke(g, s))
  }, [])

  // Size the canvas to its box at device resolution.
  useLayoutEffect(() => {
    const box = boxRef.current
    const c = canvasRef.current
    if (!box || !c) return
    const fit = () => {
      const dpr = window.devicePixelRatio || 1
      const r = box.getBoundingClientRect()
      c.width = Math.round(r.width * dpr)
      c.height = Math.round(r.height * dpr)
      c.style.width = `${r.width}px`
      c.style.height = `${r.height}px`
      redraw()
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(box)
    return () => ro.disconnect()
  }, [redraw, mode])

  useEffect(() => {
    redraw()
  }, [strokes, redraw])

  const point = (e: PointerEvent | RPointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp, p: e.pointerType === 'pen' ? e.pressure : 0.5 }
  }

  const onDown = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (live.current) return // one pointer at a time
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = point(e)
    const w = (MAX_W + MIN_W) / 2
    live.current = { id: e.pointerId, stroke: [{ x: p.x, y: p.y, w }], last: p }
    setError('')
    const g = ctx()
    if (g) drawStroke(g, live.current.stroke)
  }

  const onMove = (e: RPointerEvent<HTMLCanvasElement>) => {
    const l = live.current
    if (!l || l.id !== e.pointerId) return
    const g = ctx()
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]
    for (const ev of events) {
      const p = point(ev)
      const dist = Math.hypot(p.x - l.last.x, p.y - l.last.y)
      if (dist < 0.8) continue
      const dt = Math.max(1, p.t - l.last.t)
      const speed = dist / dt
      const pressure = e.pointerType === 'pen' ? 0.5 + p.p : 1
      const target = Math.max(MIN_W, (MAX_W / (1 + speed / SPEED_K)) * pressure)
      const prevW = l.stroke[l.stroke.length - 1].w
      l.stroke.push({ x: p.x, y: p.y, w: prevW + (target - prevW) * EASE })
      l.last = p
      if (g) drawSegment(g, l.stroke, l.stroke.length - 1)
    }
  }

  const onUp = (e: RPointerEvent<HTMLCanvasElement>) => {
    const l = live.current
    if (!l || l.id !== e.pointerId) return
    live.current = null
    setStrokes((s) => [...s, l.stroke])
  }

  const undo = () => {
    setStrokes((s) => s.slice(0, -1))
    setMessage('Last stroke removed')
  }

  const clear = () => {
    setClearing(true)
    window.setTimeout(() => {
      setStrokes([])
      setTyped('')
      setClearing(false)
      setMessage('Signature cleared')
    }, 150)
  }

  const hasInk = mode === 'draw' ? strokes.length > 0 : typed.trim().length > 0

  // Export: the drawn strokes, or the typed name set in the script face,
  // cropped to the ink, on a transparent background.
  const exportPng = () => {
    const c = canvasRef.current
    if (!c) return ''
    if (mode === 'type') {
      const g = ctx()
      if (!g) return ''
      const dpr = window.devicePixelRatio || 1
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, c.width, c.height)
      g.font = `44px ${SCRIPT}`
      g.textBaseline = 'alphabetic'
      g.fillText(typed.trim(), 24, c.height / dpr - 40)
      const url = c.toDataURL('image/png')
      g.clearRect(0, 0, c.width, c.height)
      return url
    }
    return c.toDataURL('image/png')
  }

  const submit = () => {
    if (!hasInk) {
      setError(mode === 'draw' ? 'Sign to continue.' : 'Type your name to continue.')
      return
    }
    const now = new Date()
    setSigned({ url: exportPng(), at: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) })
    setMessage('Signed')
  }

  if (signed) {
    return (
      <div className="ink">
        <div className="ink-card">
          <header className="ink-head">
            <p className="ink-eyebrow">Delivery</p>
            <h2 className="ink-title">Signed for</h2>
          </header>
          <div className="ink-receipt">
            <img src={signed.url} alt="Your signature" />
            <p>
              Signed by the recipient at {signed.at} · PNG {Math.round((signed.url.length * 3) / 4 / 1024)} KB
            </p>
          </div>
          <div className="ink-foot">
            <button
              type="button"
              className="ink-btn"
              onClick={() => {
                setSigned(null)
                setStrokes([])
                setTyped('')
              }}
            >
              Sign again
            </button>
            <a className="ink-btn ink-btn-primary" href={signed.url} download="signature.png">
              Download PNG
            </a>
          </div>
        </div>
        <div role="status" className="ink-sr">
          {message}
        </div>
      </div>
    )
  }

  return (
    <div className="ink">
      <div className="ink-card">
        <header className="ink-head">
          <div>
            <p className="ink-eyebrow">Delivery · Order 20481</p>
            <h2 className="ink-title">Sign for your package</h2>
          </div>
          <div className="ink-seg" role="group" aria-label="Signature method">
            <button type="button" aria-pressed={mode === 'draw'} onClick={() => setMode('draw')}>
              Draw
            </button>
            <button type="button" aria-pressed={mode === 'type'} onClick={() => setMode('type')}>
              Type instead
            </button>
          </div>
        </header>

        <div ref={boxRef} className={`ink-pad${clearing ? ' is-clearing' : ''}`} data-mode={mode}>
          <canvas
            ref={canvasRef}
            className="ink-canvas"
            role="img"
            aria-label={strokes.length ? `Signature, ${strokes.length} strokes` : 'Signature pad. Draw with a finger, mouse or pen'}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            hidden={mode === 'type'}
          />
          {mode === 'type' && (
            <div className="ink-typed">
              <label htmlFor="ink-name" className="ink-sr">
                Your full name
              </label>
              <input
                id="ink-name"
                className="ink-name"
                value={typed}
                autoComplete="name"
                placeholder="Your full name"
                onChange={(e) => {
                  setTyped(e.target.value)
                  setError('')
                }}
              />
              <span className="ink-script" aria-hidden="true">
                {typed || ' '}
              </span>
            </div>
          )}
          <div className="ink-line" aria-hidden="true">
            <span>×</span>
          </div>
          {mode === 'draw' && !strokes.length && <span className="ink-placeholder">Sign here</span>}
        </div>

        <p className="ink-error" role="alert">
          {error}
        </p>

        <div className="ink-foot">
          {mode === 'draw' && (
            <>
              <button type="button" className="ink-btn" onClick={undo} disabled={!strokes.length}>
                Undo
              </button>
              <button type="button" className="ink-btn" onClick={clear} disabled={!strokes.length}>
                Clear
              </button>
            </>
          )}
          <button type="button" className="ink-btn ink-btn-primary" onClick={submit}>
            Continue
          </button>
        </div>
      </div>
      <p className="ink-hint">Sign with your finger. Move fast and the line thins, slow down and it swells, like a pen.</p>

      <div role="status" className="ink-sr">
        {message}
      </div>
    </div>
  )
}
