import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './styles.css'

// Filter light. Rows a chip hides fold into beads that fly into the chip;
// turning the chip off sends them back to their slots. A row matched by two
// active chips is held by the one switched on first.

interface Issue {
  id: number
  title: string
  resolved: boolean
  bot: boolean
  dup: boolean
  key: string
}

const ISSUES: Issue[] = [
  { id: 1, key: 'MIN-212', title: 'Checkout button jumps on iOS', resolved: false, bot: false, dup: false },
  { id: 2, key: 'MIN-209', title: 'Bump vite to 6.1', resolved: false, bot: true, dup: false },
  { id: 3, key: 'MIN-207', title: 'Date picker skips March 31', resolved: true, bot: false, dup: false },
  { id: 4, key: 'MIN-206', title: 'Avatar upload fails over 4 MB', resolved: false, bot: false, dup: false },
  { id: 5, key: 'MIN-204', title: 'Checkout button moves on Safari', resolved: false, bot: false, dup: true },
  { id: 6, key: 'MIN-201', title: 'Weekly dependency report', resolved: true, bot: true, dup: false },
  { id: 7, key: 'MIN-198', title: 'Dark mode flashes on load', resolved: true, bot: false, dup: false },
  { id: 8, key: 'MIN-197', title: 'Search ignores accents', resolved: false, bot: false, dup: false },
  { id: 9, key: 'MIN-195', title: 'Bump react to 19.1', resolved: false, bot: true, dup: false },
  { id: 10, key: 'MIN-190', title: 'Invite link expires too soon', resolved: true, bot: false, dup: false },
  { id: 11, key: 'MIN-188', title: 'Dark mode flash after login', resolved: false, bot: false, dup: true },
  { id: 12, key: 'MIN-185', title: 'Export CSV drops last row', resolved: false, bot: false, dup: false },
]

type ChipId = 'resolved' | 'bot' | 'dup'
const CHIPS: { id: ChipId; label: string; noun: string }[] = [
  { id: 'resolved', label: 'Resolved', noun: 'resolved' },
  { id: 'bot', label: 'Bots', noun: 'bot' },
  { id: 'dup', label: 'Duplicates', noun: 'duplicate' },
]

const matches = (i: Issue, c: ChipId) => i[c]

function holders(active: ChipId[]) {
  const m = new Map<number, ChipId>()
  for (const i of ISSUES) {
    const c = active.find((a) => matches(i, a))
    if (c) m.set(i.id, c)
  }
  return m
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'
const FLY = 'cubic-bezier(0.5, 0, 0.2, 1)'

export default function Prototype() {
  const reduced = usePrefersReducedMotion()
  const [active, setActive] = useState<ChipId[]>([])
  const [live, setLive] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const rowEls = useRef(new Map<number, HTMLLIElement>())
  const chipEls = useRef(new Map<ChipId, HTMLButtonElement>())
  const running = useRef<Animation[]>([])
  const returning = useRef<{ ids: number[]; from: Map<number, ChipId> } | null>(null)
  // Source of truth for toggles, so a quick second tap builds on the first.
  const activeRef = useRef<ChipId[]>([])
  // The chip lights the moment it is pressed; rows follow.
  const [pressed, setPressed] = useState<ChipId[]>([])

  const held = holders(active)

  const point = (el: Element) => {
    const root = rootRef.current!.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    return { x: r.left - root.left + r.width / 2, y: r.top - root.top + r.height / 2, w: r.width }
  }

  // A bead of light that flies on a gentle arc between two points.
  const bead = (a: { x: number; y: number }, b: { x: number; y: number }, delay: number, onLand?: () => void) => {
    const root = rootRef.current
    if (!root) return
    const el = document.createElement('span')
    el.className = 'fl-bead'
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
      { duration: 560, delay, easing: FLY, fill: 'both' },
    )
    running.current.push(anim)
    const end = () => {
      el.remove()
      onLand?.()
    }
    anim.finished.then(end, end)
  }

  const pulse = (chip: ChipId) => {
    const el = chipEls.current.get(chip)
    if (!el || reduced) return
    el.animate(
      [
        { boxShadow: '0 0 0 1px oklch(0.8 0.12 250 / 0.9), 0 0 18px oklch(0.7 0.15 250 / 0.6)' },
        { boxShadow: '0 0 0 1px oklch(0.8 0.12 250 / 0.5), 0 0 0 oklch(0.7 0.15 250 / 0)' },
      ],
      { duration: 320, easing: 'ease-out' },
    )
  }

  const toggle = (chip: ChipId) => {
    running.current.forEach((a) => a.finish())
    running.current = []
    const prev = activeRef.current
    const next = prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    activeRef.current = next
    setPressed(next)
    const before = holders(prev)
    const after = holders(next)
    const leaving = ISSUES.filter((i) => !before.has(i.id) && after.has(i.id))
    const back = ISSUES.filter((i) => before.has(i.id) && !after.has(i.id))
    const handed = ISSUES.filter((i) => before.has(i.id) && after.has(i.id) && before.get(i.id) !== after.get(i.id))

    const shown = ISSUES.length - after.size
    const turnedOn = next.includes(chip)
    const noun = CHIPS.find((c) => c.id === chip)!.noun
    const n = turnedOn ? leaving.length + handed.length : back.length
    setLive(
      turnedOn
        ? `Hiding ${leaving.length} ${noun}${handed.length ? `, ${handed.length} more already hidden by another filter` : ''}. ${shown} of ${ISSUES.length} showing.`
        : `Showing ${n} ${noun} again${handed.length ? `, ${handed.length} still hidden by another filter` : ''}. ${shown} of ${ISSUES.length} showing.`,
    )

    // Chip to chip hand-overs.
    if (!reduced) {
      handed.forEach((i, k) => {
        const a = chipEls.current.get(before.get(i.id)!)
        const b = chipEls.current.get(after.get(i.id)!)
        if (a && b) bead(point(a), point(b), k * 40, () => pulse(after.get(i.id)!))
      })
    }

    if (back.length) returning.current = { ids: back.map((i) => i.id), from: before }

    if (!leaving.length) {
      setActive(activeRef.current)
      return
    }
    // Fold leaving rows, fly a bead from each into its chip, then commit.
    const folds: Promise<unknown>[] = []
    leaving.forEach((i, k) => {
      const row = rowEls.current.get(i.id)
      if (!row) return
      const h = row.offsetHeight
      const delay = k * 45
      if (reduced) {
        const a = row.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-out', fill: 'forwards' })
        running.current.push(a)
        folds.push(a.finished.catch(() => {}))
        return
      }
      const target = chipEls.current.get(after.get(i.id)!)
      if (target) bead(point(row), point(target), delay + 60, () => pulse(after.get(i.id)!))
      const a = row.animate(
        [
          { height: `${h}px`, opacity: 1, transform: 'scaleX(1)', filter: 'blur(0)' },
          { height: `${h}px`, opacity: 0.4, transform: 'scaleX(0.96)', filter: 'blur(2px)', offset: 0.3 },
          { height: '0px', opacity: 0, transform: 'scaleX(0.9)', filter: 'blur(4px)' },
        ],
        { duration: 380, delay, easing: EASE, fill: 'forwards' },
      )
      running.current.push(a)
      folds.push(a.finished.catch(() => {}))
    })
    Promise.all(folds).then(() => setActive(activeRef.current))
  }

  // Rows coming back: they mount at full size, so open them from zero and
  // send a bead from the chip that was holding each one.
  useLayoutEffect(() => {
    const ret = returning.current
    if (!ret) return
    returning.current = null
    ret.ids.forEach((id, k) => {
      const row = rowEls.current.get(id)
      if (!row) return
      if (reduced) {
        row.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' })
        return
      }
      const h = row.offsetHeight
      const chip = chipEls.current.get(ret.from.get(id)!)
      const delay = k * 45
      if (chip) bead(point(chip), point(row), delay)
      row.animate(
        [
          { height: '0px', opacity: 0, filter: 'blur(4px)' },
          { height: `${h}px`, opacity: 0, filter: 'blur(4px)', offset: 0.5 },
          { height: `${h}px`, opacity: 1, filter: 'blur(0)' },
        ],
        { duration: 620, delay, easing: EASE, fill: 'backwards' },
      )
    })
  }, [active, reduced])

  const visible = ISSUES.filter((i) => !held.has(i.id))

  return (
    <div className="fl" ref={rootRef}>
      <div className="fl-card">
        <div className="fl-head">
          <div>
            <p className="fl-eyebrow">Issues · minimal-ui</p>
            <h2 className="fl-title">Open work</h2>
          </div>
          <span className="fl-readout" aria-hidden="true">
            {visible.length}/{ISSUES.length} shown
          </span>
        </div>

        <div className="fl-chips" role="group" aria-label="Hide issues">
          {CHIPS.map((c) => {
            const on = pressed.includes(c.id)
            const holding = [...holders(pressed).values()].filter((h) => h === c.id).length
            const would = ISSUES.filter((i) => matches(i, c.id)).length
            return (
              <button
                key={c.id}
                type="button"
                className="fl-chip"
                aria-pressed={on}
                data-on={on || undefined}
                ref={(el) => {
                  if (el) chipEls.current.set(c.id, el)
                }}
                onClick={() => toggle(c.id)}
              >
                <span className="fl-chip-dot" aria-hidden="true" />
                <span>Hide {c.label.toLowerCase()}</span>
                <span className="fl-chip-n">
                  {on ? holding : would}
                </span>
              </button>
            )
          })}
        </div>

        <ul className="fl-list" aria-label="Issues">
          {visible.map((i) => (
            <li
              key={i.id}
              className="fl-row"
              ref={(el) => {
                if (el) rowEls.current.set(i.id, el)
                else rowEls.current.delete(i.id)
              }}
            >
              <span className="fl-row-in">
                <span className="fl-state" data-resolved={i.resolved || undefined} aria-hidden="true" />
                <span className="fl-vh">{i.resolved ? 'Resolved: ' : 'Open: '}</span>
                <span className="fl-key">{i.key}</span>
                <span className="fl-name">{i.title}</span>
                {i.bot && <span className="fl-tag">bot</span>}
                {i.dup && <span className="fl-tag">dup</span>}
              </span>
            </li>
          ))}
          {visible.length === 0 && <li className="fl-empty">Everything is hidden.</li>}
        </ul>
      </div>
      <p className="fl-hint" aria-hidden="true">
        tap a chip · the rows it hides go into it, and come back out
      </p>
      <p className="fl-sr" role="status">
        {live}
      </p>
    </div>
  )
}
