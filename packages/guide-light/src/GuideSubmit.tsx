import { forwardRef, useCallback, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { useGuide } from './context'

export interface GuideSubmitProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Show the mono count of required fields passing, such as `2/4`. */
  count?: boolean
  children?: ReactNode
}

/** The form's submit button, where the light starts and ends. */
export const GuideSubmit = forwardRef<HTMLButtonElement, GuideSubmitProps>(function GuideSubmit(
  { count = true, className, children, ...rest },
  ref,
) {
  const ctx = useGuide('GuideSubmit')
  const { registerSubmit } = ctx
  const setRefs = useCallback(
    (el: HTMLButtonElement | null) => {
      registerSubmit(el)
      if (typeof ref === 'function') ref(el)
      else if (ref) ref.current = el
    },
    [ref, registerSubmit],
  )
  const ratio = ctx.total > 0 ? ctx.passing / ctx.total : 0

  return (
    <button
      {...rest}
      ref={setRefs}
      type="submit"
      className={className ? `guidelight-submit ${className}` : 'guidelight-submit'}
      data-done={ctx.done || undefined}
    >
      <span className="guidelight-fill" aria-hidden="true" style={{ transform: `scaleX(${ratio})` }} />
      <span className="guidelight-label">{children}</span>
      {count && ctx.total > 0 && (
        <span className="guidelight-count" aria-hidden="true">
          {ctx.passing}/{ctx.total}
        </span>
      )}
    </button>
  )
})
