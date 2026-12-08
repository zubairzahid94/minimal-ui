import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useInsertionEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'
import { injectStyles } from './styles'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'
import { borderHalves } from './borderHalves'

export type LimitBand = 'ok' | 'low' | 'zero' | 'over'

export interface LimitState {
  /** Characters typed, counted by Unicode code point (see the README on emoji). */
  count: number
  max: number
  /** Characters left; negative once over. */
  remaining: number
  /** count / max, unclamped. */
  ratio: number
  over: boolean
  band: LimitBand
}

type Slot = ReactNode | ((state: LimitState) => ReactNode)

export interface LimitGlowProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'defaultValue' | 'children' | 'className' | 'style'> {
  /** The field's text. LimitGlow is controlled: pass value and onChange. */
  value: string
  /** The hard limit. The light meets itself at the top of the border here. */
  max?: number
  /** Fraction of `max` where the light starts to warm from neutral to amber. */
  warnAt?: number
  /** Fraction of `max` from which "N characters left" is described to assistive tech and announced. */
  countAt?: number
  /** Tunes the surface, text and light for a dark or light page. */
  theme?: 'dark' | 'light'
  /** Corner radius of the field in px; the light follows it. */
  radius?: number
  /** Let the text past the limit spill out of the field. */
  spill?: boolean
  /** Rendered inside the field, above the text (a label, a To: line). */
  header?: Slot
  /** Rendered inside the field, below the text (a counter, a send button). */
  footer?: Slot
  /** Fires when the band changes: ok, low (in the last countAt), zero, over. */
  onLimitChange?: (state: LimitState) => void
  /** Applied to the root element. */
  className?: string
  style?: CSSProperties
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const nChars = (n: number) => `${n} ${n === 1 ? 'character' : 'characters'}`

function bandOf(remaining: number, ratio: number, countAt: number): LimitBand {
  if (remaining < 0) return 'over'
  if (remaining === 0) return 'zero'
  if (ratio >= countAt) return 'low'
  return 'ok'
}

export const LimitGlow = forwardRef<HTMLTextAreaElement, LimitGlowProps>(function LimitGlow(
  {
    value,
    max = 280,
    warnAt = 0.7,
    countAt = 0.8,
    theme = 'dark',
    radius = 18,
    spill = true,
    header,
    footer,
    onLimitChange,
    className,
    style,
    rows = 3,
    id,
    'aria-describedby': describedBy,
    ...textareaProps
  },
  forwardedRef,
) {
  const reduced = usePrefersReducedMotion()
  const autoId = useId()
  const inputId = id ?? `lgw-${autoId}`
  const descId = `${inputId}-limit`
  const frameRef = useRef<HTMLDivElement>(null)
  const leftRef = useRef<SVGPathElement>(null)
  const rightRef = useRef<SVGPathElement>(null)
  // The light starts where the text already is: no fill animation on mount.
  const [shown, setShown] = useState(() => (max > 0 ? [...value].length / max : 0))
  const shownRef = useRef(shown)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [announce, setAnnounce] = useState('')
  const lastBand = useRef<LimitBand | null>(null)
  const prevOverflow = useRef(Math.max(0, [...value].length - max))

  // Insertion effects run before layout and paint, so the first frame is
  // already styled.
  useInsertionEffect(() => {
    injectStyles()
  }, [])

  const chars = [...value]
  const count = chars.length
  const remaining = max - count
  const ratio = max > 0 ? count / max : 0
  const over = remaining < 0
  const band = bandOf(remaining, ratio, countAt)
  const state: LimitState = { count, max, remaining, ratio, over, band }

  useLayoutEffect(() => {
    const el = frameRef.current
    if (!el) return
    const measure = () => setSize({ w: el.offsetWidth, h: el.offsetHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Ease the light toward the new length. Typing a character moves it a
  // little; a paste carries it around the corner instead of jumping.
  useEffect(() => {
    if (reduced) {
      shownRef.current = ratio
      setShown(ratio)
      return
    }
    let raf = 0
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 30))
      last = now
      const next = ratio + (shownRef.current - ratio) * Math.exp(-dt / 0.09)
      shownRef.current = Math.abs(next - ratio) < 0.0005 ? ratio : next
      setShown(shownRef.current)
      if (shownRef.current !== ratio) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [ratio, reduced])

  // Announce only when crossing into a new band, never on every keystroke.
  const onLimitChangeRef = useRef(onLimitChange)
  onLimitChangeRef.current = onLimitChange
  useEffect(() => {
    if (lastBand.current === band) return
    const first = lastBand.current === null
    lastBand.current = band
    if (!first) {
      if (band === 'over') setAnnounce(`${nChars(-remaining)} over the limit`)
      else if (band === 'zero') setAnnounce('Character limit reached')
      else if (band === 'low') setAnnounce(`${nChars(remaining)} left`)
      else setAnnounce('')
    }
    onLimitChangeRef.current?.(state)
    // state is derived from band and remaining; band is the trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [band])

  const setTextareaRef = useCallback(
    (node: HTMLTextAreaElement | null) => {
      if (typeof forwardedRef === 'function') forwardedRef(node)
      else if (forwardedRef) forwardedRef.current = node
    },
    [forwardedRef],
  )

  // Colour: neutral for most of the message, then amber (hue 85) to red
  // (hue 25) between warnAt and the limit; red once over.
  const warm = clamp01((shown - warnAt) / Math.max(0.0001, 1 - warnAt))
  const light = theme === 'light'
  const hue = over ? 25 : 85 - warm * 60
  const chroma = over ? 0.21 : warm * 0.17
  const lightness = over ? (light ? 0.6 : 0.68) : light ? 0.45 + warm * 0.2 : 0.9 - warm * 0.14
  const lineAlpha = over ? 1 : 0.25 + 0.75 * Math.max(warm, clamp01(shown / Math.max(warnAt, 0.0001)) * 0.35)
  const bloom = over ? 1 : warm * warm * (light ? 0.5 : 0.85)
  const f = clamp01(shown)

  const tip = (path: SVGPathElement | null) => {
    if (!path || f <= 0 || f >= 1) return null
    try {
      return path.getPointAtLength(path.getTotalLength() * f)
    } catch {
      return null
    }
  }
  const lt = tip(leftRef.current)
  const rt = tip(rightRef.current)
  const paths = size.w ? borderHalves(size.w, size.h, radius) : null

  const inLimit = over ? chars.slice(0, max).join('') : value
  const overflowChars = over ? chars.slice(max) : []
  const overflowText = overflowChars.join('')
  // After deleting back under the limit, the last spilled text stays in the
  // spill while it slides back up under the edge, instead of vanishing.
  const lastSpill = useRef<string[]>([])
  if (over) lastSpill.current = overflowChars
  const spillChars = over ? overflowChars : lastSpill.current
  // Characters added to the overflow since the last render drop in; the rest
  // stay still.
  const newFrom = !over
    ? spillChars.length
    : overflowChars.length > prevOverflow.current
      ? prevOverflow.current
      : overflowChars.length
  useEffect(() => {
    prevOverflow.current = overflowChars.length
  })

  const description =
    band === 'over'
      ? `${nChars(-remaining)} over the limit of ${max}`
      : ratio >= countAt
        ? `${nChars(remaining)} left`
        : ''

  const render = (slot: Slot | undefined) => (typeof slot === 'function' ? slot(state) : slot)

  const rootStyle = {
    '--lgw-h': hue,
    '--lgw-c': chroma,
    '--lgw-l': lightness,
    '--lgw-a': lineAlpha,
    '--lgw-bloom': bloom,
    '--lgw-radius': `${radius}px`,
    '--lgw-pad-x': '16px',
    '--lgw-pad-y': '6px',
    '--lgw-min-height': `calc(${rows} * 1lh)`,
    fontSize: 16,
    lineHeight: '24px',
    ...style,
  } as CSSProperties

  return (
    <div className={className ? `lgw ${className}` : 'lgw'} data-theme={theme}
      data-over={over || undefined}
      data-spill={spill ? 'on' : 'off'}
      style={rootStyle}
    >
      <div className="lgw-frame" ref={frameRef}>
        {paths && (
          <svg className="lgw-light" width={size.w} height={size.h} aria-hidden="true" focusable="false">
            <g className="lgw-bloom">
              <path d={paths.left} pathLength={1} strokeDasharray={`${f} 1`} />
              <path d={paths.right} pathLength={1} strokeDasharray={`${f} 1`} />
            </g>
            <g className="lgw-line">
              <path ref={leftRef} d={paths.left} pathLength={1} strokeDasharray={`${f} 1`} />
              <path ref={rightRef} d={paths.right} pathLength={1} strokeDasharray={`${f} 1`} />
            </g>
            {lt && rt && (
              <g className="lgw-tips">
                <circle cx={lt.x} cy={lt.y} r="2" />
                <circle cx={rt.x} cy={rt.y} r="2" />
              </g>
            )}
          </svg>
        )}

        {render(header)}

        <div className="lgw-field">
          <div className="lgw-mirror" aria-hidden="true">
            {inLimit}
            {over && <span className="lgw-ghost">{overflowText}</span>}
            {'​'}
          </div>
          <textarea
            {...textareaProps}
            ref={setTextareaRef}
            id={inputId}
            className="lgw-input"
            rows={rows}
            value={value}
            aria-invalid={over || textareaProps['aria-invalid'] || undefined}
            aria-describedby={[describedBy, descId].filter(Boolean).join(' ')}
          />
        </div>

        {render(footer)}
      </div>

      {spill && (
        <div className="lgw-spill" aria-hidden="true">
          <div className="lgw-spill-clip">
            <div className="lgw-spill-bleed" />
            <p className="lgw-spill-text">
              {spillChars.length > 0 ? (
                <>
                  {spillChars.slice(0, newFrom).join('')}
                  {spillChars.slice(newFrom).map((ch, i) => (
                    <span key={`${newFrom + i}-${ch}`} className="lgw-new">
                      {ch}
                    </span>
                  ))}
                </>
              ) : (
                '​'
              )}
            </p>
          </div>
        </div>
      )}

      <span id={descId} className="lgw-sr">
        {description}
      </span>
      <span role="status" className="lgw-sr">
        {announce}
      </span>
    </div>
  )
})
