import {
  forwardRef,
  useCallback,
  useEffect,
  useInsertionEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type MouseEvent,
} from 'react'
import { injectStyles } from './styles'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'
import { useSyncRequest, type SyncStatus } from './useSyncRequest'

export interface SyncSwitchProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'value' | 'defaultValue' | 'children' | 'role'> {
  /** The saved value. Without it the switch keeps its own, starting at `defaultChecked`. */
  checked?: boolean
  /** Starting saved value when `checked` is not given. */
  defaultChecked?: boolean
  /**
   * Save the change. Return a promise: resolve and the switch latches,
   * reject (or throw) and it springs back. Anything else counts as saved.
   */
  onCheckedChange?: (next: boolean) => void | Promise<unknown>
  /** Every phase change, for a readout or a Retry. */
  onStatusChange?: (status: SyncStatus) => void
  /** Accessible name, also used in announcements. Or pass `aria-labelledby`. */
  label?: string
  /** `md` is 52 x 32, `sm` is 40 x 24. */
  size?: 'sm' | 'md'
  /** Tunes colours for the surface underneath. */
  theme?: 'dark' | 'light'
  /** OKLCH hue of the light. */
  hue?: number
  /** Announce saving, saved and failed in a polite live region. */
  announce?: boolean
}

const GEOMETRY = {
  md: { w: 52, h: 32, thumb: 26 },
  sm: { w: 40, h: 24, thumb: 18 },
} as const
const INSET = 3
// The light approaches the thumb on 1 - e^(-t / TAU): quick at first, then
// easing in behind it for as long as the request is out. Only the answer
// closes the last gap.
const TAU = 420
// How far behind the thumb's trailing side the light waits, in px.
const GAP = 4

export const SyncSwitch = forwardRef<HTMLButtonElement, SyncSwitchProps>(function SyncSwitch(
  {
    checked,
    defaultChecked = false,
    onCheckedChange,
    onStatusChange,
    label,
    size = 'md',
    theme = 'dark',
    hue = 220,
    announce = true,
    className,
    style,
    disabled,
    onClick,
    ...rest
  },
  ref,
) {
  useInsertionEffect(() => {
    injectStyles()
  }, [])

  const reduced = usePrefersReducedMotion()
  const { shown, phase, toggle } = useSyncRequest({ checked, defaultChecked, onCheckedChange, onStatusChange })
  const g = GEOMETRY[size]
  const travel = g.w - g.thumb - INSET * 2
  const full = (on: boolean) => (on ? g.w : 0)

  const [edge, setEdge] = useState(() => full(shown))
  const [settling, setSettling] = useState(true)
  const [latch, setLatch] = useState(0)
  const [flash, setFlash] = useState(0)
  const [message, setMessage] = useState('')
  const edgeRef = useRef(edge)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const setRefs = useCallback(
    (el: HTMLButtonElement | null) => {
      buttonRef.current = el
      if (typeof ref === 'function') ref(el)
      else if (ref) ref.current = el
    },
    [ref],
  )
  // The light's edge is written straight to the button while it moves, so a
  // pending save costs no React render per frame. The settled value also goes
  // through state, and is written here too in case state already held it.
  const writeEdge = (e: number, settle: boolean) => {
    edgeRef.current = e
    const el = buttonRef.current
    if (!el) return
    // In the same style change as the edge, so the settle transition applies.
    if (settle) el.setAttribute('data-settling', '')
    else el.removeAttribute('data-settling')
    el.style.setProperty('--syncsw-edge', `${e}px`)
  }
  const frame = useRef(0)
  const announceFrame = useRef(0)
  const lastPhase = useRef(phase)

  const say = (text: string) => {
    if (!announce) return
    // Clear, then set on the next frame, so a repeated sentence is still a change.
    setMessage('')
    cancelAnimationFrame(announceFrame.current)
    announceFrame.current = requestAnimationFrame(() => setMessage(text))
  }

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current)
      cancelAnimationFrame(announceFrame.current)
    },
    [],
  )

  // Drive the light from the phase.
  useEffect(() => {
    cancelAnimationFrame(frame.current)
    const name = label ? `${label}: ` : ''
    const prev = lastPhase.current
    lastPhase.current = phase

    if (phase !== 'pending') {
      setSettling(true)
      writeEdge(full(shown), true)
      setEdge(edgeRef.current)
      if (phase === 'saved' && prev === 'pending') {
        if (shown && !reduced) setLatch((n) => n + 1)
        say(`${name}saved, ${shown ? 'on' : 'off'}`)
      }
      if (phase === 'failed' && prev === 'pending') {
        setFlash((n) => n + 1)
        say(`${name}couldn't save, turned back ${shown ? 'on' : 'off'}`)
      }
      return
    }

    say(`${name}saving`)
    if (reduced) {
      // No travel: the light sits at its final place, dimmed until confirmed.
      setSettling(true)
      writeEdge(full(shown), true)
      setEdge(edgeRef.current)
      return
    }
    setSettling(false)
    const from = edgeRef.current
    const goal = shown ? INSET + travel - GAP : INSET + g.thumb + GAP
    const t0 = performance.now()
    const tick = () => {
      writeEdge(from + (goal - from) * (1 - Math.exp(-(performance.now() - t0) / TAU)), false)
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
    // `shown` changes with every toggle, which restarts the light from where it is.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, shown, reduced, size])

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || disabled) return
    toggle(!shown)
  }

  const rootStyle = {
    '--syncsw-w': `${g.w}px`,
    '--syncsw-h': `${g.h}px`,
    '--syncsw-thumb': `${g.thumb}px`,
    '--syncsw-travel': `${travel}px`,
    '--syncsw-edge': `${edge}px`,
    '--syncsw-hue': hue,
    ...style,
  } as CSSProperties

  return (
    <>
      <button
        aria-label={label}
        {...rest}
        ref={setRefs}
        type="button"
        role="switch"
        aria-checked={shown}
        aria-busy={phase === 'pending' || undefined}
        disabled={disabled}
        onClick={handleClick}
        className={className ? `syncsw ${className}` : 'syncsw'}
        data-theme={theme}
        data-size={size}
        data-phase={phase}
        data-on={shown || undefined}
        data-settling={settling || undefined}
        style={rootStyle}
      >
        <span className="syncsw-track" aria-hidden="true">
          <span className="syncsw-fill" />
          <span className="syncsw-edge" />
          {flash > 0 && <span key={flash} className="syncsw-flash" onAnimationEnd={() => setFlash(0)} />}
        </span>
        <span className="syncsw-thumb" aria-hidden="true">
          {/* Mounted only for its one bloom, so it never replays later. */}
          {latch > 0 && shown && <span key={latch} className="syncsw-latch" onAnimationEnd={() => setLatch(0)} />}
        </span>
      </button>
      {announce && (
        <span role="status" className="syncsw-sr">
          {message}
        </span>
      )}
    </>
  )
})
