import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useInsertionEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { injectStyles } from './styles'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'
import { isApplePlatform, selectContents, writeClipboard } from './clipboard'

export type CopyPhase = 'idle' | 'copied' | 'failed'

export interface CopyStatus {
  phase: CopyPhase
  /** Characters in `value`, counted by code point. */
  chars: number
  /** Lines in `value`. */
  lines: number
  /** What the write failed with, on `failed`. */
  error?: unknown
}

export interface CopyLightProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onCopy'> {
  /** What gets copied. */
  value: string
  /** What the field shows, when it differs (a masked key). Runs of `•` light one by one. */
  display?: string
  /** Names the button ("Copy secret key") and the announcements. */
  label?: string
  /** Block layout, scanned line by line. Defaults to whether `value` has a newline. */
  multiline?: boolean
  /** Line numbers in the block. */
  lineNumbers?: boolean
  /** Mono readout: "Copied 45 chars", "Copied 3 lines", or the fallback hint. */
  readout?: boolean
  /** Tunes colours for the surface underneath. */
  theme?: 'dark' | 'light'
  /** OKLCH hue of the light. */
  hue?: number
  /** ms the check stays before the copy icon returns. */
  resetAfter?: number
  /** Announce copied and failed in a polite live region. */
  announce?: boolean
  /** After a successful write. */
  onCopy?: (value: string) => void
  /** When both clipboard paths fail. The text is selected for a manual copy. */
  onCopyError?: (error: unknown) => void
  /** Every phase change. */
  onStatusChange?: (status: CopyStatus) => void
}

// Copy is frequent, so the sweep stays short and nothing loops.
const LINE_SWEEP = 380
const BLOCK_SWEEP = 360
const PER_LINE = 24
const MAX_SWEEP = 640
const GLOW = 900
const SLIDE_EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'

/** Sine in-out: the beam eases in, reads at speed, eases into the button. */
function easeInOut(x: number) {
  return 0.5 - Math.cos(Math.PI * x) / 2
}

export const CopyLight = forwardRef<HTMLDivElement, CopyLightProps>(function CopyLight(
  {
    value,
    display,
    label = 'value',
    multiline,
    lineNumbers = false,
    readout = true,
    theme = 'dark',
    hue = 165,
    resetAfter = 2000,
    announce = true,
    onCopy,
    onCopyError,
    onStatusChange,
    className,
    style,
    ...rest
  },
  ref,
) {
  useInsertionEffect(() => {
    injectStyles()
  }, [])

  const id = useId()
  const reduced = usePrefersReducedMotion()
  const block = multiline ?? value.includes('\n')
  const shown = display ?? value
  const masked = display !== undefined && display !== value
  const chars = Array.from(value).length
  const lines = value.split('\n').length

  const [phase, setPhase] = useState<CopyPhase>('idle')
  const [message, setMessage] = useState('')
  const [catchKey, setCatchKey] = useState(0)

  const boxRef = useRef<HTMLDivElement>(null)
  const moverRef = useRef<HTMLDivElement>(null)
  const litRef = useRef<HTMLDivElement>(null)
  const beamRef = useRef<HTMLSpanElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const animations = useRef<Animation[]>([])
  const timers = useRef<number[]>([])
  const run = useRef(0)
  const raf = useRef(0)
  const statusCb = useRef(onStatusChange)
  statusCb.current = onStatusChange

  const clearRun = useCallback(() => {
    for (const a of animations.current) a.cancel()
    animations.current = []
    for (const t of timers.current) window.clearTimeout(t)
    timers.current = []
    cancelAnimationFrame(raf.current)
    for (const el of [moverRef.current, beamRef.current, litRef.current]) {
      if (!el) continue
      el.style.transform = ''
      el.style.opacity = ''
      el.style.clipPath = ''
    }
  }, [])

  useEffect(() => clearRun, [clearRun])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const report = (next: CopyPhase, error?: unknown) => {
    setPhase(next)
    statusCb.current?.({ phase: next, chars, lines, error })
  }

  const sweep = () => {
    const box = boxRef.current
    const mover = moverRef.current
    const lit = litRef.current
    const beam = beamRef.current
    if (!box || !mover || !lit || !beam || typeof lit.animate !== 'function') {
      setCatchKey((n) => n + 1)
      return
    }

    if (reduced) {
      animations.current.push(
        lit.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], {
          duration: GLOW,
          easing: 'ease-out',
        }),
      )
      setCatchKey((n) => n + 1)
      return
    }

    // One clock drives the beam, the lit edge and the slide, so the edge of
    // the light is always exactly where the beam is.
    const along = block ? mover.offsetHeight : mover.scrollWidth
    // Room to show the beam before the box's faded end.
    const visible = box.clientWidth - 16 - 24
    const overflow = block ? 0 : Math.max(0, along - visible)
    const travel = block
      ? Math.min(MAX_SWEEP, BLOCK_SWEEP + lines * PER_LINE)
      : Math.min(MAX_SWEEP + 300, LINE_SWEEP + overflow * 1.4)
    const begin = performance.now()

    const frame = (now: number) => {
      const x = Math.min(1, (now - begin) / travel)
      const p = easeInOut(x)
      const at = p * along
      // Fade the beam in over the first 10% and out over the last 8%.
      beam.style.opacity = String(Math.min(1, x / 0.1, (1 - x) / 0.08))
      if (block) {
        beam.style.transform = `translateY(${at}px)`
        lit.style.clipPath = `inset(0 0 ${(1 - p) * 100}% 0)`
      } else {
        const slide = Math.min(overflow, Math.max(0, at - visible + 8))
        mover.style.transform = slide ? `translateX(${-slide}px)` : ''
        beam.style.transform = `translateX(${at}px)`
        lit.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`
      }
      lit.style.opacity = '1'
      if (x < 1) {
        raf.current = requestAnimationFrame(frame)
        return
      }
      // Landed: the button catches the light, the text cools, the tail slides home.
      beam.style.opacity = '0'
      setCatchKey((n) => n + 1)
      lit.style.opacity = '0'
      lit.style.clipPath = ''
      animations.current.push(lit.animate([{ opacity: 1 }, { opacity: 0 }], { duration: GLOW, easing: 'ease-out' }))
      const slide = -new DOMMatrixReadOnly(getComputedStyle(mover).transform).m41
      if (slide > 0) {
        mover.style.transform = ''
        animations.current.push(
          mover.animate(
            [
              { transform: `translateX(${-slide}px)` },
              { transform: `translateX(${-slide}px)`, offset: 0.35 },
              { transform: 'translateX(0)' },
            ],
            { duration: 700, easing: SLIDE_EASE },
          ),
        )
      }
    }
    raf.current = requestAnimationFrame(frame)
  }

  const copy = async () => {
    const mine = ++run.current
    clearRun()
    const result = await writeClipboard(value)
    if (run.current !== mine) return
    if (result.ok) {
      sweep()
      report('copied')
      setMessage(`${label} copied, ${block ? `${lines} lines` : `${chars} characters`}.`)
      onCopy?.(value)
      later(() => report('idle'), resetAfter)
    } else {
      report('failed', result.error)
      const keys = isApplePlatform() ? '⌘C' : 'Ctrl+C'
      setMessage(
        masked
          ? `Couldn't copy ${label}. The browser blocked the clipboard.`
          : `Couldn't copy ${label}. The text is selected, press ${keys}.`,
      )
      if (textRef.current && !masked) selectContents(textRef.current)
      onCopyError?.(result.error)
      later(() => report('idle'), Math.max(resetAfter, 4000))
    }
  }

  const keys = typeof navigator !== 'undefined' && isApplePlatform() ? '⌘C' : 'Ctrl+C'
  const readoutText =
    phase === 'copied'
      ? block
        ? `Copied ${lines} lines`
        : `Copied ${chars} chars`
      : phase === 'failed'
        ? masked
          ? 'Copy blocked by the browser'
          : `Copy blocked, press ${keys}`
        : block
          ? `${lines} lines`
          : `${chars} chars`

  const content: ReactNode = block ? (
    shown.split('\n').map((line, i) => (
      <span className="copyl-line" key={i}>
        {lineNumbers && (
          <span className="copyl-ln" aria-hidden="true">
            {i + 1}
          </span>
        )}
        <Dots text={line || ' '} />
      </span>
    ))
  ) : (
    <Dots text={shown} />
  )

  const tail = Array.from(value).slice(-4).join('')

  const button = (
    <button
      type="button"
      className="copyl-btn"
      onClick={copy}
      aria-label={`Copy ${label}`}
      data-copied={phase === 'copied' || undefined}
    >
      <span key={catchKey} className="copyl-catch" data-on={catchKey > 0 || undefined} aria-hidden="true" />
      <span className="copyl-icon copyl-icon-copy" aria-hidden="true">
        <CopyIcon />
      </span>
      <span className="copyl-icon copyl-icon-check" aria-hidden="true">
        <CheckIcon />
      </span>
    </button>
  )

  const readoutEl = readout ? (
    <span className="copyl-readout" aria-hidden="true">
      {readoutText}
    </span>
  ) : null

  const valueBox = (
    <div className="copyl-box" ref={boxRef}>
      <div className="copyl-mover" ref={moverRef}>
        <div className="copyl-text" ref={textRef} aria-hidden={masked || undefined}>
          {content}
        </div>
        <div className="copyl-text copyl-lit" ref={litRef} aria-hidden="true">
          {content}
        </div>
        <span className="copyl-beam" ref={beamRef} aria-hidden="true" />
      </div>
      {masked && (
        <span className="copyl-sr">
          {label}, hidden, ends in {tail}
        </span>
      )}
    </div>
  )

  return (
    <div
      ref={ref}
      {...rest}
      className={className ? `copyl ${className}` : 'copyl'}
      style={{ '--copyl-hue': hue, ...style } as CSSProperties}
      data-theme={theme}
      data-kind={block ? 'block' : 'line'}
      data-phase={phase}
    >
      {block ? (
        <div className="copyl-field">
          {valueBox}
          <div className="copyl-bar">
            {readoutEl ?? <span />}
            {button}
          </div>
        </div>
      ) : (
        <>
          <div className="copyl-field">
            {valueBox}
            {button}
          </div>
          {readoutEl && <div className="copyl-under">{readoutEl}</div>}
        </>
      )}
      <span className="copyl-sr" role="status" id={`${id}-status`}>
        {announce ? message : ''}
      </span>
    </div>
  )
})

/** Dot runs render as their own spans, so they light as the beam crosses them. */
function Dots({ text }: { text: string }) {
  if (!text.includes('•')) return <>{text}</>
  return (
    <>
      {text.split(/(•+)/).map((part, i) =>
        part.startsWith('•') ? (
          <span className="copyl-dots" key={i}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  )
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="5.25" y="5.25" width="8" height="8" rx="2" />
      <path d="M10.75 5.25V4.5a1.75 1.75 0 0 0-1.75-1.75H4.5A1.75 1.75 0 0 0 2.75 4.5V9a1.75 1.75 0 0 0 1.75 1.75h.75" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
