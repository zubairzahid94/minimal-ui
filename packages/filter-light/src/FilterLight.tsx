import {
  forwardRef,
  useCallback,
  useEffect,
  useInsertionEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { injectStyles } from './styles'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'
import { holders, type FilterKey, type FilterLightFilter } from './holders'

export interface FilterLightProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The full list. */
  items: readonly T[]
  /** Stable key per item. */
  getKey: (item: T) => FilterKey
  /** One chip per filter. Each chip hides the items it matches. */
  filters: readonly FilterLightFilter<T>[]
  /** Row content, rendered inside the package's `<li>`. */
  renderItem: (item: T) => ReactNode
  /** Controlled active filter ids, in the order they were switched on. */
  active?: readonly string[]
  /** Uncontrolled starting value. */
  defaultActive?: readonly string[]
  /** A chip was pressed. */
  onActiveChange?: (active: string[]) => void
  /** Names the chip group. */
  label?: string
  /** Names the list. */
  listLabel?: string
  /** Shown when every row is hidden. */
  empty?: ReactNode
  /** Tunes colours for the surface underneath. */
  theme?: 'dark' | 'light'
  /** OKLCH hue of the light. */
  hue?: number
  /** Announce each change in a polite live region. */
  announce?: boolean
}

// Filtering happens a few times a session, so the sequence may run just
// under a second; nothing loops.
const FOLD = 380
const OPEN = 620
const FLY = 560
const STEP = 45
const MAX_STAGGER = 360
const MAX_BEADS = 16
const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'
const ARC = 'cubic-bezier(0.5, 0, 0.2, 1)'

type Point = { x: number; y: number }

function FilterLightInner<T>(
  {
    items,
    getKey,
    filters,
    renderItem,
    active: activeProp,
    defaultActive,
    onActiveChange,
    label = 'Filters',
    listLabel = 'Items',
    empty = 'Nothing to show.',
    theme = 'dark',
    hue = 250,
    announce = true,
    className,
    style,
    ...rest
  }: FilterLightProps<T>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  useInsertionEffect(() => {
    injectStyles()
  }, [])

  const reduced = usePrefersReducedMotion()
  const [internal, setInternal] = useState<string[]>(() => [...(defaultActive ?? [])])
  const target = activeProp ?? internal
  const sig = target.join('\u0000')

  const held = holders(items, getKey, filters, target)

  // Rows that are hidden and unmounted. A row leaves this set the moment a
  // chip releases it, and joins it only once its fold has finished.
  const [removed, setRemoved] = useState<Set<FilterKey>>(() => new Set(held.keys()))
  const [message, setMessage] = useState('')

  const rootRef = useRef<HTMLDivElement | null>(null)
  const rowEls = useRef(new Map<FilterKey, HTMLLIElement>())
  const badgeEls = useRef(new Map<string, HTMLSpanElement>())
  const rowAnims = useRef(new Map<FilterKey, Animation>())
  const beads = useRef(new Set<{ el: HTMLElement; anim: Animation }>())
  const pendingOpen = useRef(new Map<FilterKey, string | undefined>())
  const hiddenRef = useRef(held)
  const sigRef = useRef(sig)
  const latest = useRef({ items, getKey, filters, reduced })
  latest.current = { items, getKey, filters, reduced }

  const setRootRef = useCallback(
    (el: HTMLDivElement | null) => {
      rootRef.current = el
      if (typeof ref === 'function') ref(el)
      else if (ref) ref.current = el
    },
    [ref],
  )

  useEffect(
    () => () => {
      for (const a of rowAnims.current.values()) a.cancel()
      for (const b of beads.current) {
        b.anim.cancel()
        b.el.remove()
      }
      beads.current.clear()
    },
    [],
  )

  const pointOf = (el: Element): Point | null => {
    const root = rootRef.current
    if (!root) return null
    const a = root.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2 }
  }

  const onScreen = (el: Element) => {
    const r = el.getBoundingClientRect()
    return r.bottom > 0 && r.top < window.innerHeight
  }

  const pulse = (chip: string) => {
    const el = badgeEls.current.get(chip)
    if (!el || latest.current.reduced) return
    el.animate([{ scale: '1.18', filter: 'brightness(1.6)' }, { scale: '1', filter: 'brightness(1)' }], {
      duration: 280,
      easing: 'ease-out',
    })
  }

  /** A bead of light on a gentle arc from `a` to `b`. */
  const bead = (a: Point | null, b: Point | null, delay: number, onLand?: () => void) => {
    const root = rootRef.current
    if (!root || !a || !b) return
    const el = document.createElement('span')
    el.className = 'filterl-bead'
    el.setAttribute('aria-hidden', 'true')
    root.appendChild(el)
    const mx = (a.x + b.x) / 2 + (b.x > a.x ? -24 : 24)
    const my = Math.min(a.y, b.y) - 28
    const anim = el.animate(
      [
        { transform: `translate(${a.x}px, ${a.y}px) scale(0.6)`, opacity: 0 },
        { transform: `translate(${a.x}px, ${a.y}px) scale(1)`, opacity: 1, offset: 0.12 },
        { transform: `translate(${mx}px, ${my}px) scale(0.9)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${b.x}px, ${b.y}px) scale(0.5)`, opacity: 0.9 },
      ],
      { duration: FLY, delay, easing: ARC, fill: 'both' },
    )
    const entry = { el, anim }
    beads.current.add(entry)
    anim.finished.then(
      () => {
        el.remove()
        beads.current.delete(entry)
        onLand?.()
      },
      () => {
        el.remove()
        beads.current.delete(entry)
      },
    )
  }

  const open = (key: FilterKey, el: HTMLLIElement, from: number, chip: string | undefined, delay: number, budget: { n: number }) => {
    const { reduced: rm } = latest.current
    rowAnims.current.get(key)?.cancel()
    const h = el.offsetHeight
    const anim = rm
      ? el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' })
      : el.animate(
          [
            { height: `${from}px`, opacity: 0, filter: 'blur(4px)' },
            { height: `${h}px`, opacity: 0, filter: 'blur(4px)', offset: 0.5 },
            { height: `${h}px`, opacity: 1, filter: 'blur(0px)' },
          ],
          { duration: OPEN, delay, easing: EASE, fill: 'backwards' },
        )
    rowAnims.current.set(key, anim)
    anim.finished.then(
      () => rowAnims.current.get(key) === anim && rowAnims.current.delete(key),
      () => {},
    )
    const badge = chip ? badgeEls.current.get(chip) : undefined
    if (!rm && badge && budget.n < MAX_BEADS && onScreen(el)) {
      budget.n++
      // Aim at where the row will be once it has opened.
      const p = pointOf(el)
      bead(pointOf(badge), p && { x: p.x, y: p.y + (h - from) / 2 }, delay)
    }
  }

  // Run a transition whenever the active filters change.
  useLayoutEffect(() => {
    const { items: list, getKey: keyOf, filters: fs, reduced: rm } = latest.current
    const prev = hiddenRef.current
    const next = holders(list, keyOf, fs, target)
    hiddenRef.current = next

    if (sigRef.current === sig) {
      // Only the items changed: apply instantly.
      // A row still folding stays mounted until its fold ends.
      setRemoved((s) => {
        const want = new Set([...next.keys()].filter((k) => s.has(k) || !rowAnims.current.has(k)))
        return sameSet(s, want) ? s : want
      })
      return
    }
    const before = sigRef.current.split('\u0000').filter(Boolean)
    sigRef.current = sig

    const keys = list.map(keyOf)
    const leaving = keys.filter((k) => next.has(k) && !prev.has(k))
    const back = keys.filter((k) => prev.has(k) && !next.has(k))
    const handed = keys.filter((k) => prev.has(k) && next.has(k) && prev.get(k) !== next.get(k))
    const budget = { n: 0 }

    leaving.forEach((k, i) => {
      const el = rowEls.current.get(k)
      if (!el) return
      const from = el.getBoundingClientRect().height
      const start = pointOf(el)
      const visible = onScreen(el)
      rowAnims.current.get(k)?.cancel()
      const delay = Math.min(i * STEP, MAX_STAGGER)
      const anim = rm
        ? el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-out', fill: 'forwards' })
        : el.animate(
            [
              { height: `${from}px`, opacity: 1, transform: 'scaleX(1)', filter: 'blur(0px)' },
              { height: `${from}px`, opacity: 0.4, transform: 'scaleX(0.96)', filter: 'blur(2px)', offset: 0.3 },
              { height: '0px', opacity: 0, transform: 'scaleX(0.9)', filter: 'blur(4px)' },
            ],
            { duration: FOLD, delay, easing: EASE, fill: 'forwards' },
          )
      rowAnims.current.set(k, anim)
      anim.finished.then(
        () => {
          if (rowAnims.current.get(k) === anim) rowAnims.current.delete(k)
          if (hiddenRef.current.has(k)) setRemoved((s) => (s.has(k) ? s : new Set(s).add(k)))
        },
        () => {},
      )
      const chip = next.get(k)!
      const badge = badgeEls.current.get(chip)
      if (!rm && badge && visible && budget.n < MAX_BEADS) {
        budget.n++
        bead(start, pointOf(badge), delay + 60, () => pulse(chip))
      }
    })

    handed.forEach((k, i) => {
      const a = badgeEls.current.get(prev.get(k)!)
      const b = badgeEls.current.get(next.get(k)!)
      if (!rm && a && b && budget.n < MAX_BEADS) {
        budget.n++
        bead(pointOf(a), pointOf(b), i * 40, () => pulse(next.get(k)!))
      }
    })

    back.forEach((k, i) => {
      const el = rowEls.current.get(k)
      const delay = Math.min(i * STEP, MAX_STAGGER)
      if (el) {
        // Still folding: turn it round from where it is.
        const from = el.getBoundingClientRect().height
        rowAnims.current.get(k)?.cancel()
        open(k, el, from, prev.get(k), delay, budget)
      } else {
        pendingOpen.current.set(k, prev.get(k))
      }
    })

    setRemoved((s) => {
      const want = new Set([...s].filter((k) => next.has(k)))
      return sameSet(s, want) ? s : want
    })

    if (announce) setMessage(describe(before, target, fs, leaving.length, back.length, handed.length, list.length - next.size, list.length))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, items])

  // Rows a chip released have mounted: open them from nothing.
  useLayoutEffect(() => {
    if (pendingOpen.current.size === 0) return
    const budget = { n: 0 }
    let i = 0
    for (const [k, chip] of [...pendingOpen.current]) {
      const el = rowEls.current.get(k)
      if (!el) continue
      pendingOpen.current.delete(k)
      open(k, el, 0, chip, Math.min(i++ * STEP, MAX_STAGGER), budget)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [removed])

  const toggle = (id: string) => {
    const next = target.includes(id) ? target.filter((x) => x !== id) : [...target, id]
    if (activeProp === undefined) setInternal(next)
    onActiveChange?.(next)
  }

  const counts = new Map<string, number>()
  for (const chip of held.values()) counts.set(chip, (counts.get(chip) ?? 0) + 1)
  const rows = items.filter((item) => !removed.has(getKey(item)))

  return (
    <div
      ref={setRootRef}
      className={className ? `filterl ${className}` : 'filterl'}
      data-theme={theme}
      style={{ '--filterl-hue': hue, ...style } as CSSProperties}
      {...rest}
    >
      <div className="filterl-chips" role="group" aria-label={label}>
        {filters.map((f) => {
          const on = target.includes(f.id)
          const n = on ? counts.get(f.id) ?? 0 : items.filter(f.match).length
          return (
            <button key={f.id} type="button" className="filterl-chip" aria-pressed={on} data-on={on || undefined} onClick={() => toggle(f.id)}>
              <span className="filterl-dot" aria-hidden="true" />
              <span>{f.label}</span>
              <span
                className="filterl-n"
                aria-hidden="true"
                ref={(el) => {
                  if (el) badgeEls.current.set(f.id, el)
                  else badgeEls.current.delete(f.id)
                }}
              >
                {n}
              </span>
              <span className="filterl-sr">{on ? `, hiding ${n}` : `, ${n} match`}</span>
            </button>
          )
        })}
      </div>

      <ul className="filterl-list" aria-label={listLabel}>
        {rows.map((item) => {
          const k = getKey(item)
          return (
            <li
              key={k}
              className="filterl-row"
              ref={(el) => {
                if (el) rowEls.current.set(k, el)
                else rowEls.current.delete(k)
              }}
            >
              {renderItem(item)}
            </li>
          )
        })}
        {rows.length === 0 && <li className="filterl-empty">{empty}</li>}
      </ul>

      {announce && (
        <p className="filterl-sr" role="status">
          {message}
        </p>
      )}
    </div>
  )
}

function sameSet<K>(a: Set<K>, b: Set<K>) {
  if (a.size !== b.size) return false
  for (const k of a) if (!b.has(k)) return false
  return true
}

function describe<T>(
  before: string[],
  after: readonly string[],
  filters: readonly FilterLightFilter<T>[],
  hid: number,
  back: number,
  handed: number,
  shown: number,
  total: number,
) {
  const tail = `${shown} of ${total} showing.`
  const added = after.filter((x) => !before.includes(x))
  const dropped = before.filter((x) => !after.includes(x))
  const name = (id: string) => filters.find((f) => f.id === id)?.label ?? id
  if (added.length === 1 && dropped.length === 0) {
    return `${name(added[0])} on, hid ${hid}.${handed ? ` ${handed} already hidden by another filter.` : ''} ${tail}`
  }
  if (dropped.length === 1 && added.length === 0) {
    return `${name(dropped[0])} off, ${back} back${handed ? `, ${handed} still hidden by another filter` : ''}. ${tail}`
  }
  return `Filters changed. ${tail}`
}

/** Filter chips whose hidden rows fly into the chip as light, and back out. */
export const FilterLight = forwardRef(FilterLightInner) as <T>(
  props: FilterLightProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement | null
