import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import './styles.css'

const MAX = 280
const SHOW_COUNT_AT = 0.8 // the number appears in the last fifth
const RADIUS = 18
const SAMPLE =
  'Shipping today: the new billing page is live for every workspace. Invoices now group by project, and you can download a year of them at once. '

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

// Two halves of the rounded border, both starting at the bottom centre and
// ending at the top centre: the left one runs clockwise, the right one
// counter-clockwise, so the light meets itself at the top at 100%.
function halves(w: number, h: number, r: number) {
  const s = 0.75 // half the stroke, so the line sits on the border
  const x0 = s
  const y0 = s
  const x1 = w - s
  const y1 = h - s
  const rr = Math.max(0, r - s)
  const cx = w / 2
  const left = `M${cx} ${y1} L${x0 + rr} ${y1} A${rr} ${rr} 0 0 1 ${x0} ${y1 - rr} L${x0} ${y0 + rr} A${rr} ${rr} 0 0 1 ${x0 + rr} ${y0} L${cx} ${y0}`
  const right = `M${cx} ${y1} L${x1 - rr} ${y1} A${rr} ${rr} 0 0 0 ${x1} ${y1 - rr} L${x1} ${y0 + rr} A${rr} ${rr} 0 0 0 ${x1 - rr} ${y0} L${cx} ${y0}`
  return { left, right }
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

export default function LimitGlow() {
  const reduced = usePrefersReducedMotion()
  const reducedRef = useRef(reduced)
  reducedRef.current = reduced
  const [text, setText] = useState(SAMPLE.trim())
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [shown, setShown] = useState(0) // the light's position, eased toward the target
  const [error, setError] = useState('')
  const [flash, setFlash] = useState(0)
  const [announce, setAnnounce] = useState('')
  const [sent, setSent] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const leftRef = useRef<SVGPathElement>(null)
  const rightRef = useRef<SVGPathElement>(null)
  const shownRef = useRef(0)
  const lastBand = useRef('')

  const count = [...text].length
  const target = count / MAX

  useLayoutEffect(() => {
    const el = cardRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.borderBoxSize[0].inlineSize, h: e.borderBoxSize[0].blockSize }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Ease the light toward the new length; under reduced motion it jumps.
  useEffect(() => {
    if (reducedRef.current) {
      shownRef.current = target
      setShown(target)
      return
    }
    let raf = 0
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 30))
      last = now
      const next = target + (shownRef.current - target) * Math.exp(-dt / 0.09)
      shownRef.current = Math.abs(next - target) < 0.0005 ? target : next
      setShown(shownRef.current)
      if (shownRef.current !== target) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target])

  // Announce only when crossing into a new band, not on every keystroke.
  useEffect(() => {
    const left = MAX - count
    const band = left < 0 ? 'over' : left === 0 ? 'zero' : left <= 20 ? 'low' : 'ok'
    if (band !== lastBand.current) {
      if (band === 'over') setAnnounce(`${-left} characters over the limit`)
      else if (band === 'zero') setAnnounce('Character limit reached')
      else if (band === 'low') setAnnounce(`${left} characters left`)
      else if (lastBand.current) setAnnounce('')
      lastBand.current = band
    }
    if (left >= 0 && error) setError('')
  }, [count, error])

  const f = clamp01(shown)
  const over = count > MAX
  // Colour: neutral white for most of the message, then amber (hue 85) to
  // red (hue 25) across the last 30%.
  const warm = clamp01((shown - 0.7) / 0.3)
  const hue = over ? 25 : 85 - warm * 60
  const chroma = over ? 0.21 : warm * 0.17
  const light = over ? 0.68 : 0.9 - warm * 0.14
  const lineAlpha = over ? 1 : 0.25 + 0.75 * Math.max(warm, clamp01(shown / 0.7) * 0.35)
  const bloom = over ? 1 : warm * warm * 0.85

  const tip = (path: SVGPathElement | null) => {
    if (!path || f <= 0) return null
    const p = path.getPointAtLength(path.getTotalLength() * f)
    return p
  }
  const lt = tip(leftRef.current)
  const rt = tip(rightRef.current)
  const { left, right } = size.w ? halves(size.w, size.h, RADIUS) : { left: '', right: '' }

  const submit = () => {
    if (over) {
      setError(`Shorten it by ${count - MAX} characters to post.`)
      setFlash((n) => n + 1)
      textareaRef.current?.focus()
      return
    }
    if (!count) return
    setSent(true)
    setText('')
    setAnnounce('Posted')
    window.setTimeout(() => setSent(false), 1600)
  }

  const remaining = MAX - count
  const showCount = count / MAX >= SHOW_COUNT_AT

  return (
    <div className="lg">
      <div
        ref={cardRef}
        className={`lg-card${over ? ' is-over' : ''}`}
        style={
          {
            '--lg-h': hue,
            '--lg-c': chroma,
            '--lg-l': light,
            '--lg-a': lineAlpha,
            '--lg-bloom': bloom,
          } as CSSProperties
        }
      >
        {size.w > 0 && (
          <svg className="lg-light" width={size.w} height={size.h} aria-hidden="true">
            <g className="lg-bloom" key={flash} data-flash={flash > 0 || undefined}>
              <path d={left} pathLength={1} strokeDasharray={`${f} 1`} />
              <path d={right} pathLength={1} strokeDasharray={`${f} 1`} />
            </g>
            <g className="lg-line">
              <path ref={leftRef} d={left} pathLength={1} strokeDasharray={`${f} 1`} />
              <path ref={rightRef} d={right} pathLength={1} strokeDasharray={`${f} 1`} />
            </g>
            {lt && rt && f < 1 && (
              <g className="lg-tips">
                <circle cx={lt.x} cy={lt.y} r="2" />
                <circle cx={rt.x} cy={rt.y} r="2" />
              </g>
            )}
          </svg>
        )}

        <label className="lg-label" htmlFor="lg-input">
          New post
        </label>
        <div className="lg-field">
          {/* Mirror behind the textarea: same text, transparent, with the
              overflow wrapped in a mark so it gets an underglow. */}
          <div className="lg-mirror" aria-hidden="true">
            {[...text].slice(0, MAX).join('')}
            {over && <mark>{[...text].slice(MAX).join('')}</mark>}
            {'​'}
          </div>
          <textarea
            id="lg-input"
            ref={textareaRef}
            className="lg-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What shipped today?"
            rows={3}
            aria-describedby="lg-count lg-error"
            aria-invalid={over || undefined}
          />
        </div>

        <div className="lg-foot">
          <button type="button" className="lg-ghost" onClick={() => setText((t) => (t ? `${t} ${SAMPLE.trim()}` : SAMPLE.trim()))}>
            Add a sentence
          </button>
          <span
            id="lg-count"
            className={`lg-count${showCount ? ' is-shown' : ''}${over ? ' is-over' : ''}`}
            aria-label={over ? `${-remaining} characters over the limit` : `${remaining} characters left`}
          >
            {remaining}
          </span>
          <button type="button" className="lg-send" onClick={submit}>
            <span className={`lg-send-label${sent ? ' is-hidden' : ''}`}>Post</span>
            <span className={`lg-send-label lg-send-done${sent ? '' : ' is-hidden'}`} aria-hidden={!sent}>
              Posted
            </span>
          </button>
        </div>
      </div>

      <p id="lg-error" className="lg-error" role="alert">
        {error}
      </p>
      <p className="lg-hint">Type, paste or tap “Add a sentence”. The border fills from the bottom; {MAX} characters meet at the top.</p>

      <div role="status" className="lg-sr">
        {announce}
      </div>
    </div>
  )
}
