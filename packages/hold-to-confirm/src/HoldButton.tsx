import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { useHold } from './useHold'

export type HoldVariant = 'fill' | 'ring'

export interface HoldButtonProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    | 'onProgress'
    | 'children'
    | 'onPointerDown'
    | 'onPointerUp'
    | 'onPointerLeave'
    | 'onPointerCancel'
    | 'onKeyDown'
    | 'onKeyUp'
    | 'onContextMenu'
    | 'onBlur'
  > {
  onConfirm: () => void
  duration?: number
  variant?: HoldVariant
  confirmThreshold?: number
  color?: string
  onCancel?: () => void
  onProgress?: (progress: number) => void
  children?: ReactNode
  /** Content shown in place of `children` once the hold is confirmed — e.g.
   *  a checkmark and "Deleted." The package has no opinion on what "done"
   *  should look like; omit this and `children` just keeps showing, as
   *  before. Prefer a plain string here (not nested elements) so the
   *  accessible-name fallback below can read it — see the Accessibility
   *  section in the README if you need an icon-only confirmed state. */
  confirmedChildren?: ReactNode
}

const RING_PROPERTY_NAME = '--htc-progress'
let ringPropertyRegistered = false

// `@property` must be registered before the browser will interpolate a
// custom property smoothly; without it, --htc-progress would jump straight
// from 0% to 100% instead of animating. Registered once, lazily, on first
// mount of a ring-variant button — never at module import time, so simply
// importing the package has no side effects (keeps `sideEffects: false`
// accurate for bundlers).
function registerRingProperty() {
  if (ringPropertyRegistered || typeof document === 'undefined') return
  ringPropertyRegistered = true
  const style = document.createElement('style')
  style.textContent = `@property ${RING_PROPERTY_NAME} { syntax: '<percentage>'; inherits: false; initial-value: 0%; }`
  document.head.appendChild(style)
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window === 'undefined'
      ? false
      : window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const listener = () => setReduced(query.matches)
    query.addEventListener('change', listener)
    return () => query.removeEventListener('change', listener)
  }, [])
  return reduced
}

function textFromChildren(children: ReactNode): string | undefined {
  if (typeof children === 'string') return children
  if (typeof children === 'number') return String(children)
  return undefined
}

export const HoldButton = forwardRef<HTMLButtonElement, HoldButtonProps>(function HoldButton(
  {
    onConfirm,
    duration = 1500,
    variant = 'fill',
    confirmThreshold = 1,
    color = '#2563eb',
    disabled = false,
    onCancel,
    onProgress,
    className,
    style,
    children,
    confirmedChildren,
    'aria-label': ariaLabel,
    ...rest
  },
  forwardedRef,
) {
  const reducedMotion = usePrefersReducedMotion()
  const innerRef = useRef<HTMLButtonElement | null>(null)

  const { holding, confirmed, handlers } = useHold({
    duration,
    confirmThreshold,
    disabled,
    onConfirm,
    onCancel,
    onProgress,
  })

  useEffect(() => {
    if (variant === 'ring') registerRingProperty()
  }, [variant])

  // A brief scale pulse marks the confirm instant so it reads as a distinct
  // "done" moment rather than the fill/ring sweep just quietly stopping.
  // Uses the Web Animations API (fires once, exactly when `confirmed` flips
  // true) rather than a CSS class toggle — re-applying the same inline
  // `animation` value on re-render wouldn't replay it.
  useEffect(() => {
    if (!confirmed || reducedMotion) return
    innerRef.current?.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }],
      { duration: 300, easing: 'ease-out' },
    )
  }, [confirmed, reducedMotion])

  const setRefs = (node: HTMLButtonElement | null) => {
    innerRef.current = node
    if (typeof forwardedRef === 'function') forwardedRef(node)
    else if (forwardedRef) (forwardedRef as { current: HTMLButtonElement | null }).current = node
  }

  const displayChildren = confirmed && confirmedChildren !== undefined ? confirmedChildren : children
  const displayText = textFromChildren(displayChildren)
  // Native <button> gets its accessible name from visible text automatically; only inject a fallback when there's no text at all (icon-only buttons) and the consumer hasn't supplied their own aria-label.
  const fallbackLabel = ariaLabel ?? (displayText ? undefined : 'Hold to confirm')

  const active = holding || confirmed
  // Reduced motion: the transition always finishes in a fixed 150ms, so it reads as a quick fade cue instead of a progressive fill tracking the real hold duration. The actual hold timing (safety-relevant) never changes — only the visual feedback does.
  const transitionMs = reducedMotion ? 150 : duration
  // Faint while holding (reads as in-progress, not already done); settles to
  // near-full opacity once confirmed. Same accent color carries both states
  // — just deeper when the action has actually completed.
  const fillOpacity = confirmed ? 0.95 : reducedMotion ? 0.35 : 0.25

  const overlayStyle: CSSProperties =
    variant === 'ring'
      ? ({
          position: 'absolute',
          inset: -6,
          borderRadius: '9999px',
          background: `conic-gradient(${color} var(${RING_PROPERTY_NAME}), transparent 0)`,
          WebkitMask:
            'radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px))',
          mask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px))',
          [RING_PROPERTY_NAME]: active ? '100%' : '0%',
          transition: holding
            ? `${RING_PROPERTY_NAME} ${transitionMs}ms linear`
            : `${RING_PROPERTY_NAME} 150ms ease-out`,
          pointerEvents: 'none',
        } as CSSProperties)
      : {
          position: 'absolute',
          inset: 0,
          transformOrigin: 'left center',
          transform: `scaleX(${active ? 1 : 0})`,
          transition: holding
            ? `transform ${transitionMs}ms linear`
            : 'transform 150ms ease-out, opacity 250ms ease-out',
          background: color,
          opacity: fillOpacity,
          borderRadius: 'inherit',
          pointerEvents: 'none',
        }

  return (
    <button
      type="button"
      {...rest}
      {...handlers}
      ref={setRefs}
      disabled={disabled || confirmed}
      aria-busy={holding || undefined}
      aria-label={fallbackLabel}
      className={className}
      style={{
        position: 'relative',
        isolation: 'isolate',
        overflow: variant === 'fill' ? 'hidden' : 'visible',
        userSelect: 'none',
        touchAction: 'none',
        ...style,
      }}
    >
      <span style={overlayStyle} aria-hidden="true" />
      <span style={{ position: 'relative' }}>{displayChildren}</span>
    </button>
  )
})
