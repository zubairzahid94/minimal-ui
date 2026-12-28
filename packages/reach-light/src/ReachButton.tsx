import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { useReach } from './context'

export interface ReachButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** The idle label, such as "Delete". */
  children?: ReactNode
  /** The armed label. Defaults to "{verb} {count}?". */
  armedLabel?: (count: number) => ReactNode
  /** Show the selected count beside the idle label. */
  showCount?: boolean
}

export const ReachButton = forwardRef<HTMLButtonElement, ReachButtonProps>(function ReachButton(
  { children, armedLabel, showCount = true, className, onClick, disabled, type, ...rest },
  ref,
) {
  const ctx = useReach('ReachButton')
  const { count, armed, busy, verb } = ctx

  const setRefs = (el: HTMLButtonElement | null) => {
    ;(ctx.buttonRef as { current: HTMLButtonElement | null }).current = el
    if (typeof ref === 'function') ref(el)
    else if (ref) ref.current = el
  }

  const off = disabled || count === 0

  return (
    <button
      ref={setRefs}
      type={type ?? 'button'}
      className={className ? `reachl-btn ${className}` : 'reachl-btn'}
      data-armed={armed || undefined}
      aria-busy={busy || undefined}
      aria-describedby={armed ? ctx.descId : undefined}
      disabled={off}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || busy) return
        if (armed) ctx.confirm()
        else ctx.arm()
      }}
      {...rest}
    >
      <span key={ctx.catchKey} className="reachl-catch" data-on={ctx.catchKey > 0 || undefined} aria-hidden="true" />
      <span className="reachl-btn-label">
        {armed ? (
          armedLabel ? armedLabel(count) : `${verb} ${count}?`
        ) : (
          <>
            {children ?? verb}
            {showCount && count > 0 && <span className="reachl-btn-count"> {count}</span>}
          </>
        )}
      </span>
    </button>
  )
})
