import {
  forwardRef,
  useCallback,
  useEffect,
  useInsertionEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type FormHTMLAttributes,
  type ReactNode,
} from 'react'
import { GuideContext, readStatus, useIsoLayoutEffect, type Control, type FieldEntry, type GuideContextValue } from './context'
import { injectStyles } from './styles'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

export interface InvalidField {
  /** The control's `name`, or its id when it has none. */
  name: string
  /** The field's label, as announced. */
  label: string
  /** The message shown under the field. */
  message: string
  element: Control | null
}

export interface GuideLightProps extends Omit<FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'noValidate'> {
  /**
   * Called when Submit is pressed and every field passes. Receives the submit
   * event untouched: call `event.preventDefault()` in a single-page app. With
   * no handler, the form submits natively.
   */
  onValidSubmit?: (event: FormEvent<HTMLFormElement>) => void
  /** Called when Submit is pressed and fields fail, first one first. */
  onInvalidSubmit?: (fields: InvalidField[]) => void
  /** Tunes colours for the surface underneath. */
  theme?: 'dark' | 'light'
  /** OKLCH hue of the light that marks passing fields. The warning light stays amber. */
  hue?: number
  /** Announce what failed in a polite live region. */
  announce?: boolean
  children?: ReactNode
}

interface Geometry {
  nodes: { id: string; y: number; required: boolean }[]
  submitY: number | null
  halo: { top: number; left: number; width: number; height: number; radius: string } | null
}

const EMPTY_GEO: Geometry = { nodes: [], submitY: null, halo: null }

// Travel time grows with distance, within bounds a person reads as one motion.
const flightMs = (distance: number) => Math.min(760, Math.max(320, 260 + distance * 0.9))
// cubic-bezier(0.65, 0, 0.35, 1) is close to an ease-in-out cubic; the spark
// leaves the button, cruises, and settles on the node.
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function sameGeo(a: Geometry, b: Geometry) {
  return JSON.stringify(a) === JSON.stringify(b)
}

function anchorFor(control: Control): HTMLElement {
  // A checkbox or radio is small; its halo wraps the label it sits in.
  if (control instanceof HTMLInputElement && (control.type === 'checkbox' || control.type === 'radio')) {
    return (control.closest('label') as HTMLElement | null) ?? control
  }
  return control
}

export const GuideLight = forwardRef<HTMLFormElement, GuideLightProps>(function GuideLight(
  { onValidSubmit, onInvalidSubmit, theme = 'dark', hue = 200, announce = true, className, style, children, ...rest },
  ref,
) {
  useInsertionEffect(() => {
    injectStyles()
  }, [])

  const reduced = usePrefersReducedMotion()
  const formRef = useRef<HTMLFormElement | null>(null)
  const submitRef = useRef<HTMLButtonElement | null>(null)
  const sparkRef = useRef<HTMLSpanElement>(null)
  const trailRef = useRef<HTMLSpanElement>(null)
  const entries = useRef(new Map<string, FieldEntry>())
  const run = useRef(0)
  const frame = useRef(0)
  const timer = useRef(0)
  const announceFrame = useRef(0)
  const measureFrame = useRef(0)
  // Settles the flight in progress, so an interrupted Submit never hangs.
  const pending = useRef<((arrived: boolean) => void) | null>(null)

  const [version, setVersion] = useState(0)
  const [tick, setTick] = useState(0)
  const [attempted, setAttempted] = useState(false)
  const [target, setTarget] = useState<string | null>(null)
  const [lit, setLit] = useState<Set<string> | null>(null)
  const [done, setDone] = useState(false)
  const [geo, setGeo] = useState<Geometry>(EMPTY_GEO)
  const [message, setMessage] = useState('')

  const setRefs = useCallback(
    (el: HTMLFormElement | null) => {
      formRef.current = el
      if (typeof ref === 'function') ref(el)
      else if (ref) ref.current = el
    },
    [ref],
  )

  const ordered = useCallback(() => {
    const list = [...entries.current.entries()].filter(([, e]) => e.el)
    list.sort(([, a], [, b]) =>
      a.el!.compareDocumentPosition(b.el!) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    )
    return list.map(([id, entry]) => ({ id, entry, status: readStatus(entry) }))
  }, [])

  const register = useCallback((id: string, entry: FieldEntry) => {
    entries.current.set(id, entry)
    setVersion((v) => v + 1)
    return () => {
      entries.current.delete(id)
      setVersion((v) => v + 1)
    }
  }, [])

  const notify = useCallback(() => setTick((t) => t + 1), [])

  const registerSubmit = useCallback((el: HTMLButtonElement | null) => {
    submitRef.current = el
    setVersion((v) => v + 1)
  }, [])

  // Vertical centre of an element, in the form's coordinates. Read live, so a
  // message that opens or a scroll mid-flight never leaves the light behind.
  const yOf = (el: Element | null | undefined): number | null => {
    const form = formRef.current
    if (!form || !el) return null
    const f = form.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    return r.top - f.top + r.height / 2
  }

  const fields = ordered()
  // Counted: every required field, plus any optional one that fails right now,
  // so the count never reads complete while Submit would still stop.
  const counted = fields.filter((f) => f.status.required || f.status.invalid)
  const passing = counted.filter((f) => !f.status.invalid).length
  const targetStatus = target ? fields.find((f) => f.id === target)?.status : undefined

  const measure = useCallback(() => {
    const form = formRef.current
    if (!form) return
    const f = form.getBoundingClientRect()
    const list = ordered()
    const nodes = list
      .filter((x) => x.status.control)
      .map((x) => ({ id: x.id, y: Math.round(yOf(x.status.control)! * 2) / 2, required: x.status.required }))
    const submitY = submitRef.current ? Math.round(yOf(submitRef.current)! * 2) / 2 : null
    let halo: Geometry['halo'] = null
    const t = target ? list.find((x) => x.id === target) : undefined
    if (t?.status.control) {
      const anchor = anchorFor(t.status.control)
      const r = anchor.getBoundingClientRect()
      halo = {
        top: r.top - f.top,
        left: r.left - f.left,
        width: r.width,
        height: r.height,
        radius: getComputedStyle(anchor).borderRadius || '8px',
      }
    }
    const next = { nodes, submitY, halo }
    setGeo((prev) => (sameGeo(prev, next) ? prev : next))
  }, [ordered, target])

  // One measurement per frame at most, however many commits or resizes ask.
  const measureRef = useRef(measure)
  measureRef.current = measure
  const scheduleMeasure = useCallback(() => {
    if (measureFrame.current) return
    measureFrame.current = requestAnimationFrame(() => {
      measureFrame.current = 0
      measureRef.current()
    })
  }, [])

  // Fields, messages and the button may have moved after a commit.
  useIsoLayoutEffect(() => {
    scheduleMeasure()
  })

  useEffect(() => {
    const form = formRef.current
    if (!form) return
    const ro = new ResizeObserver(scheduleMeasure)
    ro.observe(form)
    const onEdit = () => setTick((t) => t + 1)
    // A native reset clears values after the event, so re-read on the next task.
    const onReset = () => {
      stopLight()
      cancelAnimationFrame(announceFrame.current)
      setMessage('')
      setAttempted(false)
      setTarget(null)
      setLit(null)
      setDone(false)
      window.setTimeout(onEdit, 0)
    }
    form.addEventListener('input', onEdit)
    form.addEventListener('change', onEdit)
    form.addEventListener('reset', onReset)
    window.addEventListener('resize', scheduleMeasure)
    return () => {
      ro.disconnect()
      form.removeEventListener('input', onEdit)
      form.removeEventListener('change', onEdit)
      form.removeEventListener('reset', onReset)
      window.removeEventListener('resize', scheduleMeasure)
    }
  }, [scheduleMeasure])

  useEffect(
    () => () => {
      run.current++
      cancelAnimationFrame(frame.current)
      cancelAnimationFrame(announceFrame.current)
      cancelAnimationFrame(measureFrame.current)
      clearTimeout(timer.current)
      pending.current?.(false)
      pending.current = null
    },
    [],
  )

  // Stop any flight and clear what it left on screen.
  const stopLight = () => {
    run.current++
    cancelAnimationFrame(frame.current)
    pending.current?.(false)
    pending.current = null
    for (const el of [sparkRef.current, trailRef.current]) {
      if (!el) continue
      el.getAnimations().forEach((a) => a.cancel())
      el.style.opacity = '0'
    }
  }

  const say = (text: string) => {
    if (!announce) return
    // Clear, then set on the next frame, so a repeated sentence is still a change.
    setMessage('')
    cancelAnimationFrame(announceFrame.current)
    announceFrame.current = requestAnimationFrame(() => setMessage(text))
  }

  /** Fly the spark between two live positions. Resolves true on arrival, false if interrupted. */
  const fly = (getFrom: () => number | null, getTo: () => number | null, tone: 'warn' | 'ok', onY?: (y: number) => void) =>
    new Promise<boolean>((settle) => {
      const resolve = (arrived: boolean) => {
        if (pending.current === resolve) pending.current = null
        settle(arrived)
      }
      pending.current = resolve
      const spark = sparkRef.current
      const trail = trailRef.current
      const from0 = getFrom()
      const to0 = getTo()
      if (!spark || !trail || from0 === null || to0 === null) return resolve(true)
      const id = run.current
      const duration = flightMs(Math.abs(to0 - from0))
      spark.dataset.tone = tone
      trail.dataset.tone = tone
      spark.getAnimations().forEach((a) => a.cancel())
      trail.getAnimations().forEach((a) => a.cancel())
      const t0 = performance.now()
      const step = (now: number) => {
        if (run.current !== id) return resolve(false)
        const p = Math.min(1, (now - t0) / duration)
        const from = getFrom() ?? from0
        const to = getTo() ?? to0
        const y = from + (to - from) * easeInOut(p)
        spark.style.opacity = String(Math.min(1, p / 0.08))
        spark.style.transform = `translate(-50%, ${y}px)`
        trail.style.opacity = '1'
        trail.style.transform = `translateY(${Math.min(from, y)}px) scaleY(${Math.abs(y - from)})`
        trail.dataset.dir = to < from ? 'up' : 'down'
        onY?.(y)
        if (p < 1) {
          frame.current = requestAnimationFrame(step)
          return
        }
        // Arrival: the spark blooms into the node, the trail fades behind it.
        spark.animate(
          [
            { opacity: 1, scale: '1' },
            { opacity: 0, scale: '1.8' },
          ],
          { duration: 200, easing: 'ease-out', fill: 'forwards' },
        )
        trail.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' })
        resolve(true)
      }
      frame.current = requestAnimationFrame(step)
    })

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    stopLight()
    const id = run.current
    clearTimeout(timer.current)
    const list = ordered()
    const bad = list.filter((f) => f.status.invalid)
    setAttempted(true)
    setDone(false)
    setLit(null)

    if (bad.length > 0) {
      event.preventDefault()
      const first = bad[0]
      const control = first.status.control
      onInvalidSubmit?.(
        bad.map((f) => ({
          name: f.status.control?.name || f.status.control?.id || f.id,
          label: f.status.label,
          message: f.status.message,
          element: f.status.control,
        })),
      )
      const count = `${bad.length} ${bad.length === 1 ? 'field needs' : 'fields need'} attention.`
      say(`${count} ${first.status.label}${first.status.message ? `: ${first.status.message}` : ''}`)
      if (control) {
        const r = control.getBoundingClientRect()
        if (r.top < 0 || r.bottom > window.innerHeight) {
          control.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
        }
      }
      if (reduced) {
        setTarget(first.id)
        control?.focus({ preventScroll: true })
        return
      }
      setTarget(null)
      const arrived = await fly(
        () => yOf(submitRef.current),
        () => yOf(control),
        'warn',
      )
      if (!arrived || run.current !== id) return
      setTarget(first.id)
      control?.focus({ preventScroll: true })
      return
    }

    // Every field passes: the light runs down through each node into the button.
    setTarget(null)
    onValidSubmit?.(event)
    const ids = list.filter((f) => f.status.control).map((f) => f.id)
    const finish = () => {
      setLit(new Set(ids))
      setDone(true)
      timer.current = window.setTimeout(() => {
        setDone(false)
        setLit(null)
      }, 1800)
    }
    if (reduced || ids.length === 0) return finish()
    const firstControl = list.find((f) => f.status.control)?.status.control
    const passed = new Set<string>()
    const arrived = await fly(
      () => yOf(firstControl),
      () => yOf(submitRef.current),
      'ok',
      (y) => {
        let changed = false
        for (const f of list) {
          const ny = yOf(f.status.control)
          if (ny !== null && ny <= y + 1 && !passed.has(f.id)) {
            passed.add(f.id)
            changed = true
          }
        }
        if (changed) setLit(new Set(passed))
      },
    )
    if (arrived && run.current === id) finish()
  }

  const ctx = useMemo<GuideContextValue>(
    () => ({ register, registerSubmit, attempted, target, tick, passing, total: counted.length, done, notify }),
    // `version` and `tick` re-derive the counts from the registry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [register, registerSubmit, notify, attempted, target, tick, passing, counted.length, done, version],
  )

  const railTop = geo.nodes[0]?.y ?? null
  const railBottom = geo.submitY
  const byId = new Map(fields.map((f) => [f.id, f.status]))

  const rootStyle = { '--guidelight-hue': hue, ...style } as CSSProperties

  return (
    <GuideContext.Provider value={ctx}>
      <form
        {...rest}
        ref={setRefs}
        noValidate
        onSubmit={handleSubmit}
        className={className ? `guidelight ${className}` : 'guidelight'}
        data-theme={theme}
        style={rootStyle}
      >
        <span className="guidelight-layer" aria-hidden="true">
          {railTop !== null && railBottom !== null && railBottom > railTop && (
            <span className="guidelight-rail" style={{ top: railTop, height: railBottom - railTop }} />
          )}
          <span className="guidelight-trail" ref={trailRef} />
          {geo.nodes.map((n) => {
            const s = byId.get(n.id)
            const state = lit?.has(n.id)
              ? 'ok'
              : target === n.id && s?.invalid
                ? 'target'
                : attempted && s?.invalid
                  ? 'bad'
                  : attempted && n.required && s && !s.invalid
                    ? 'ok'
                    : 'idle'
            return (
              <span
                key={n.id}
                className="guidelight-node"
                data-state={state}
                data-optional={!n.required || undefined}
                style={{ top: n.y }}
              />
            )
          })}
          {railBottom !== null && (
            <span className="guidelight-node guidelight-node-submit" data-state={done ? 'ok' : 'idle'} style={{ top: railBottom }} />
          )}
          {geo.halo && targetStatus?.invalid && (
            <span
              key={target}
              className="guidelight-halo"
              style={{
                top: geo.halo.top,
                left: geo.halo.left,
                width: geo.halo.width,
                height: geo.halo.height,
                borderRadius: geo.halo.radius,
              }}
            />
          )}
          <span className="guidelight-spark" ref={sparkRef} />
        </span>
        {children}
        {announce && (
          <span role="status" className="guidelight-sr">
            {message}
          </span>
        )}
      </form>
    </GuideContext.Provider>
  )
})
