import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
} from 'react'
import { useReach } from './context'

export interface ReachScrollProps extends HTMLAttributes<HTMLDivElement> {
  /** The list in miniature beside the scroll: the view, plus a glint per selected row. */
  rail?: boolean
  /** "N selected above" and "N selected below" buttons that scroll to them. */
  edges?: boolean
}

interface Mark {
  key: string
  top: number
  left: number
  width: number
  height: number
  delay: number
}

interface Layout {
  marks: Mark[]
  glints: number[]
  thumbTop: number
  thumbSize: number
  above: number
  below: number
}

const EMPTY: Layout = { marks: [], glints: [], thumbTop: 0, thumbSize: 1, above: 0, below: 0 }

// Light reaches the nearest rows first, 28ms apart, all within 260ms.
const STEP = 28
const MAX_DELAY = 260
const FOLD_MS = 360
const FOLD_STEP = 24
const MAX_FOLD_DELAY = 160
const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export const ReachScroll = forwardRef<HTMLDivElement, ReachScrollProps>(function ReachScroll(
  { rail = true, edges = true, className, children, ...rest },
  ref,
) {
  const ctx = useReach('ReachScroll')
  const { keys, armed, reduced, scrollApi, buttonRef } = ctx
  const viewRef = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState<Layout>(EMPTY)
  const last = useRef('')
  const frame = useRef(0)
  const folds = useRef<{ el: HTMLElement; anim: Animation; overflow: string }[]>([])

  const rows = useCallback(() => {
    const view = viewRef.current
    if (!view) return [] as HTMLElement[]
    return Array.from(view.querySelectorAll<HTMLElement>('[data-reach-key]'))
  }, [])

  const measure = useCallback(() => {
    const view = viewRef.current
    if (!view) return
    const vr = view.getBoundingClientRect()
    const top = view.scrollTop
    const bottom = top + view.clientHeight
    const total = Math.max(view.scrollHeight, 1)
    const btn = buttonRef.current?.getBoundingClientRect()
    const marks: Mark[] = []
    const glints: number[] = []
    let above = 0
    let below = 0
    for (const el of rows()) {
      const key = el.getAttribute('data-reach-key')
      if (key === null || !keys.has(key)) continue
      const r = el.getBoundingClientRect()
      if (r.height === 0) continue
      const y = r.top - vr.top + top
      const mid = y + r.height / 2
      if (mid < top) above++
      else if (mid > bottom) below++
      glints.push(mid / total)
      marks.push({ key, top: y, left: r.left - vr.left + view.scrollLeft, width: r.width, height: r.height, delay: 0 })
    }
    if (btn) {
      const bx = btn.left + btn.width / 2 - vr.left
      const by = btn.top + btn.height / 2 - vr.top + top
      const order = marks
        .map((m, i) => ({ i, d: Math.hypot(m.left + m.width / 2 - bx, m.top + m.height / 2 - by) }))
        .sort((a, b) => a.d - b.d)
      order.forEach((o, n) => (marks[o.i].delay = Math.min(n * STEP, MAX_DELAY)))
    }
    const next: Layout = {
      marks,
      glints,
      thumbTop: top / total,
      thumbSize: Math.min(1, view.clientHeight / total),
      above,
      below,
    }
    const sig = JSON.stringify(next)
    if (sig !== last.current) {
      last.current = sig
      setLayout(next)
    }
  }, [keys, rows, buttonRef])

  const schedule = useCallback(() => {
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(measure)
  }, [measure])

  useIsoLayoutEffect(() => {
    measure()
  }, [measure, armed])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule)
    ro?.observe(view)
    const content = view.firstElementChild
    if (content) ro?.observe(content)
    const mo = new MutationObserver((records) => {
      // Ignore our own marks layer.
      if (records.every((r) => (r.target as Element).closest?.('.reachl-marks'))) return
      schedule()
    })
    mo.observe(view, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-reach-key'] })
    window.addEventListener('resize', schedule)
    return () => {
      ro?.disconnect()
      mo.disconnect()
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame.current)
    }
  }, [schedule])

  // The root's fold and unfold, used by the confirm.
  useEffect(() => {
    scrollApi.current = {
      hidden: () => {
        const view = viewRef.current
        if (!view) return { above: 0, below: 0 }
        const vr = view.getBoundingClientRect()
        let above = 0
        let below = 0
        for (const el of rows()) {
          const key = el.getAttribute('data-reach-key')
          if (key === null || !keys.has(key)) continue
          const r = el.getBoundingClientRect()
          const mid = r.top + r.height / 2
          if (mid < vr.top) above++
          else if (mid > vr.bottom) below++
        }
        return { above, below }
      },
      fold: (target) => {
        const btn = buttonRef.current?.getBoundingClientRect()
        const list = rows().filter((el) => target.has(el.getAttribute('data-reach-key') ?? ''))
        if (typeof Element === 'undefined' || !list.length || typeof list[0].animate !== 'function') return Promise.resolve()
        const anims = list.map((el, i) => {
          const cs = getComputedStyle(el)
          const r = el.getBoundingClientRect()
          const overflow = el.style.overflow
          el.style.overflow = 'hidden'
          let anim: Animation
          if (reduced) {
            anim = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' })
          } else {
            const pull = btn ? Math.sign(btn.top + btn.height / 2 - (r.top + r.height / 2)) * 12 : 0
            const from = {
              height: `${r.height}px`,
              paddingTop: cs.paddingTop,
              paddingBottom: cs.paddingBottom,
              marginTop: cs.marginTop,
              marginBottom: cs.marginBottom,
              opacity: 1,
              transform: 'translateY(0) scaleX(1)',
            }
            anim = el.animate(
              [
                from,
                { ...from, opacity: 0.85, transform: `translateY(${pull / 2}px) scaleX(0.98)`, offset: 0.35 },
                {
                  height: '0px',
                  paddingTop: '0px',
                  paddingBottom: '0px',
                  marginTop: '0px',
                  marginBottom: '0px',
                  opacity: 0,
                  transform: `translateY(${pull}px) scaleX(0.92)`,
                },
              ],
              { duration: FOLD_MS, delay: Math.min(i * FOLD_STEP, MAX_FOLD_DELAY), easing: EASE, fill: 'forwards' },
            )
          }
          folds.current.push({ el, anim, overflow })
          return anim.finished.catch(() => undefined)
        })
        return Promise.all(anims).then(() => undefined)
      },
      unfold: () => {
        for (const { el, anim, overflow } of folds.current) {
          anim.cancel()
          el.style.overflow = overflow
          if (el.isConnected && typeof el.animate === 'function') {
            el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' })
          }
        }
        folds.current = []
        schedule()
      },
    }
    return () => {
      scrollApi.current = null
    }
  }, [scrollApi, rows, keys, reduced, buttonRef, schedule])

  useEffect(
    () => () => {
      for (const { anim } of folds.current) anim.cancel()
    },
    [],
  )

  const jump = (dir: 'above' | 'below') => {
    const view = viewRef.current
    if (!view) return
    const vr = view.getBoundingClientRect()
    const lit = rows().filter((el) => keys.has(el.getAttribute('data-reach-key') ?? ''))
    const target =
      dir === 'above'
        ? lit.filter((el) => el.getBoundingClientRect().top < vr.top).pop()
        : lit.find((el) => el.getBoundingClientRect().bottom > vr.bottom)
    if (!target) return
    const r = target.getBoundingClientRect()
    const y = r.top - vr.top + view.scrollTop - view.clientHeight / 2 + r.height / 2
    view.scrollTo({ top: Math.max(0, y), behavior: reduced ? 'auto' : 'smooth' })
  }

  const setRefs = (el: HTMLDivElement | null) => {
    if (typeof ref === 'function') ref(el)
    else if (ref) ref.current = el
  }

  return (
    <div ref={setRefs} className={className ? `reachl-scroll ${className}` : 'reachl-scroll'} data-rail={rail || undefined} {...rest}>
      <div className="reachl-view" ref={viewRef} onScroll={schedule}>
        {children}
        <div className="reachl-marks" aria-hidden="true">
          {layout.marks.map((m) => (
            <span
              key={m.key}
              className="reachl-mark"
              style={
                {
                  top: m.top,
                  left: m.left,
                  width: m.width,
                  height: m.height,
                  '--reachl-d': `${m.delay}ms`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>

      {rail && (
        <div className="reachl-rail" aria-hidden="true">
          <span className="reachl-thumb" style={{ top: `${layout.thumbTop * 100}%`, height: `${layout.thumbSize * 100}%` }} />
          {layout.glints.map((g, i) => (
            <span key={i} className="reachl-glint" style={{ top: `${g * 100}%` }} />
          ))}
        </div>
      )}

      {edges && (
        <>
          <button
            type="button"
            className="reachl-edge"
            data-side="top"
            data-show={layout.above > 0 || undefined}
            tabIndex={layout.above > 0 ? 0 : -1}
            aria-hidden={layout.above > 0 ? undefined : true}
            onClick={() => jump('above')}
          >
            <span aria-hidden="true">↑</span> {layout.above} selected above
            <span className="reachl-sr">, show</span>
          </button>
          <button
            type="button"
            className="reachl-edge"
            data-side="bottom"
            data-show={layout.below > 0 || undefined}
            tabIndex={layout.below > 0 ? 0 : -1}
            aria-hidden={layout.below > 0 ? undefined : true}
            onClick={() => jump('below')}
          >
            <span aria-hidden="true">↓</span> {layout.below} selected below
            <span className="reachl-sr">, show</span>
          </button>
        </>
      )}
    </div>
  )
})
