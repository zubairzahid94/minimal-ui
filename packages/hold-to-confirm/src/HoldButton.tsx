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
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onProgress' | 'children'> {
  onConfirm: () => void
  duration?: number
  variant?: HoldVariant
  confirmThreshold?: number
  color?: string
  onCancel?: () => void
  onProgress?: (progress: number) => void
  children?: ReactNode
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

  const setRefs = (node: HTMLButtonElement | null) => {
    innerRef.current = node
    if (typeof forwardedRef === 'function') forwardedRef(node)
    else if (forwardedRef) (forwardedRef as { current: HTMLButtonElement | null }).current = node
  }

  const childText = textFromChildren(children)
  // Native <button> gets its accessible name from visible text automatically;
  // only inject a fallback when there's no text at all (icon-only buttons)
  // and the consumer hasn't supplied their own aria-label.
  const fallbackLabel = ariaLabel ?? (childText ? undefined : 'Hold to confirm')

  const active = holding || confirmed
  // Reduced motion: the transition always finishes in a fixed 150ms, so it
  // reads as a quick fade cue instead of a progressive fill tracking the
  // real hold duration. The actual hold timing (safety-relevant) never
  // changes — only the visual feedback does.
  const transitionMs = reducedMotion ? 150 : duration

  const overlayStyle: CSSProperties = {
    position: 'absolute',
    inset: 0,
    transformOrigin: 'left center',
    transform: `scaleX(${active ? 1 : 0})`,
    transition: holding ? `transform ${transitionMs}ms linear` : 'transform 150ms ease-out',
    background: color,
    opacity: reducedMotion ? 0.35 : 0.25,
    borderRadius: 'inherit',
    pointerEvents: 'none',
  }

  return (
    <button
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
        overflow: 'hidden',
        userSelect: 'none',
        touchAction: 'none',
        ...style,
      }}
    >
      <span style={overlayStyle} aria-hidden="true" />
      <span style={{ position: 'relative' }}>{children}</span>
    </button>
  )
})
