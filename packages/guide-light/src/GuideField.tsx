import { forwardRef, useCallback, useId, useRef, type HTMLAttributes, type ReactNode } from 'react'
import { readStatus, useGuide, useIsoLayoutEffect, type FieldEntry } from './context'

export interface GuideFieldProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * The field's error from your own validation: a string marks it invalid and
   * is shown under it, `null` marks it valid. Leave it out to use the
   * control's native validity (`required`, `type="email"`, `pattern`, ...).
   */
  error?: string | null
  /** Whether the field counts toward the remaining count. Defaults to the control's `required`. */
  required?: boolean
  /** Name used in announcements. Defaults to the control's label. */
  label?: string
  /** Render the message under the field. Turn off when you render your own. */
  showMessage?: boolean
  children?: ReactNode
}

/**
 * One field the light can point at. Wrap a label and its input, select or
 * textarea; the first control inside is the one that gets checked and focused.
 */
export const GuideField = forwardRef<HTMLDivElement, GuideFieldProps>(function GuideField(
  { error, required, label, showMessage = true, className, children, ...rest },
  ref,
) {
  const ctx = useGuide('GuideField')
  const id = useId()
  const messageId = `${id}-message`
  const entry = useRef<FieldEntry>({ el: null, error, required, label })
  entry.current.error = error
  entry.current.required = required
  entry.current.label = label

  const setRefs = useCallback(
    (el: HTMLDivElement | null) => {
      entry.current.el = el
      if (typeof ref === 'function') ref(el)
      else if (ref) ref.current = el
    },
    [ref],
  )

  const { register, notify } = ctx
  useIsoLayoutEffect(() => register(id, entry.current), [register, id])

  // The app's own error changed: let the form re-count.
  const first = useRef(true)
  useIsoLayoutEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    notify()
  }, [error, required, notify])

  const status = entry.current.el ? readStatus(entry.current) : null
  const invalid = ctx.attempted && !!status?.invalid
  const text = invalid ? status?.message ?? '' : ''
  const shown = showMessage && invalid && text !== ''

  // Mirror the state onto the control, which owns the accessible name.
  useIsoLayoutEffect(() => {
    const control = status?.control
    if (!control) return
    if (invalid) control.setAttribute('aria-invalid', 'true')
    else control.removeAttribute('aria-invalid')
    const ids = (control.getAttribute('aria-describedby') ?? '').split(/\s+/).filter((x) => x && x !== messageId)
    if (shown) ids.push(messageId)
    if (ids.length) control.setAttribute('aria-describedby', ids.join(' '))
    else control.removeAttribute('aria-describedby')
  })

  return (
    <div
      {...rest}
      ref={setRefs}
      className={className ? `guidelight-field ${className}` : 'guidelight-field'}
      data-invalid={invalid || undefined}
      data-target={(ctx.target !== null && ctx.target === id && invalid) || undefined}
    >
      {children}
      {showMessage && (
        <p id={messageId} className="guidelight-message" hidden={!shown}>
          {text}
        </p>
      )}
    </div>
  )
})
