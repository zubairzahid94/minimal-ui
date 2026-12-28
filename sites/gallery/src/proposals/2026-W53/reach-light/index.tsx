import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './styles.css'

// Reach light. The bulk action casts light onto every row it will act on.
// Rows out of view show as glints on a rail beside the list, with counts.
// First press arms (lights the reach), second press commits.

interface Row {
  id: number
  from: string
  subject: string
  time: string
}

const SENDERS = ['Linear', 'Stripe', 'Mara Ortiz', 'GitHub', 'Figma', 'Vercel', 'Sam Lee', 'Notion', 'Calendar', 'Ana Ruiz', 'Sentry', 'Slack']
const SUBJECTS = [
  'Weekly cycle summary',
  'Your invoice is ready',
  'Re: launch checklist',
  'New review requested',
  'Comments on Onboarding v3',
  'Deployment succeeded',
  'Lunch on Thursday?',
  'Page shared with you',
  'Design sync moved to 3pm',
  'Contract draft, second pass',
  'New issue in production',
  'Unread messages in #design',
]

function makeRows(): Row[] {
  return Array.from({ length: 24 }, (_, i) => ({
    id: i + 1,
    from: SENDERS[i % SENDERS.length],
    subject: SUBJECTS[(i * 5) % SUBJECTS.length],
    time: `${9 + Math.floor(i / 4)}:${String((i * 17) % 60).padStart(2, '0')}`,
  }))
}

// A sensible starting selection: some visible, some scrolled away.
const INITIAL = new Set([2, 3, 5, 14, 19, 22])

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

export default function Prototype() {
  const reduced = usePrefersReducedMotion()
  const [rows, setRows] = useState<Row[]>(makeRows)
  const [selected, setSelected] = useState<Set<number>>(() => new Set(INITIAL))
  const [armed, setArmed] = useState(false)
  const [view, setView] = useState({ above: 0, below: 0, top: 0, size: 1 })
  const [live, setLive] = useState('')
  const [deleting, setDeleting] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const anchor = useRef<number | null>(null)
  const rowEls = useRef(new Map<number, HTMLLIElement>())

  const count = selected.size

  // Which selected rows are above or below the scroll viewport.
  const measure = useCallback(() => {
    const list = listRef.current
    if (!list) return
    const top = list.scrollTop
    const bottom = top + list.clientHeight
    let above = 0
    let below = 0
    for (const id of selected) {
      const el = rowEls.current.get(id)
      if (!el) continue
      const mid = el.offsetTop + el.offsetHeight / 2
      if (mid < top) above++
      else if (mid > bottom) below++
    }
    setView({ above, below, top: top / list.scrollHeight, size: list.clientHeight / list.scrollHeight })
  }, [selected])

  useLayoutEffect(measure, [measure, rows])

  useEffect(() => {
    if (count === 0) setArmed(false)
  }, [count])

  const toggle = (id: number, shift: boolean) => {
    setArmed(false)
    setSelected((prev) => {
      const next = new Set(prev)
      if (shift && anchor.current !== null) {
        const a = rows.findIndex((r) => r.id === anchor.current)
        const b = rows.findIndex((r) => r.id === id)
        const [lo, hi] = a < b ? [a, b] : [b, a]
        for (let i = lo; i <= hi; i++) next.add(rows[i].id)
      } else if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    anchor.current = id
  }

  const describe = (n: number, above: number, below: number) => {
    const out = [above && `${above} above the view`, below && `${below} below it`].filter(Boolean).join(' and ')
    return `Delete ${n} message${n === 1 ? '' : 's'}?${out ? ` Includes ${out}.` : ''} Press again to delete, Escape to cancel.`
  }

  const commit = () => {
    const ids = [...selected]
    setArmed(false)
    setDeleting(true)
    const btn = btnRef.current?.getBoundingClientRect()
    const done = () => {
      setRows((r) => r.filter((x) => !selected.has(x.id)))
      setSelected(new Set())
      setDeleting(false)
      setLive(`Deleted ${ids.length} message${ids.length === 1 ? '' : 's'}.`)
    }
    const anims: Animation[] = []
    ids.forEach((id, i) => {
      const el = rowEls.current.get(id)
      if (!el) return
      if (reduced) {
        anims.push(el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' }))
        return
      }
      const r = el.getBoundingClientRect()
      const dy = btn ? btn.top + btn.height / 2 - (r.top + r.height / 2) : 0
      const h = el.offsetHeight
      // Visible rows pull toward the button as they fold; all collapse.
      anims.push(
        el.animate(
          [
            { height: `${h}px`, opacity: 1, transform: 'translateY(0) scaleX(1)' },
            { height: `${h}px`, opacity: 0.9, transform: `translateY(${Math.sign(dy) * 6}px) scaleX(0.98)`, offset: 0.35 },
            { height: '0px', opacity: 0, transform: `translateY(${Math.sign(dy) * 12}px) scaleX(0.9)` },
          ],
          { duration: 360, delay: Math.min(i * 24, 160), easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' },
        ),
      )
    })
    if (btnRef.current && !reduced) {
      btnRef.current.animate(
        [{ boxShadow: '0 0 0 0 var(--rl-glow)' }, { boxShadow: '0 0 24px 2px var(--rl-glow)', offset: 0.6 }, { boxShadow: '0 0 0 0 var(--rl-glow)' }],
        { duration: 700, easing: 'ease-out' },
      )
    }
    Promise.all(anims.map((a) => a.finished)).then(done, done)
  }

  const onDelete = () => {
    if (count === 0 || deleting) return
    if (!armed) {
      setArmed(true)
      setLive(describe(count, view.above, view.below))
      return
    }
    commit()
  }

  const scrollToHidden = (dir: 'above' | 'below') => {
    const list = listRef.current
    if (!list) return
    const top = list.scrollTop
    const bottom = top + list.clientHeight
    const ids = rows.filter((r) => selected.has(r.id)).map((r) => rowEls.current.get(r.id)!)
    const target = dir === 'above' ? ids.filter((el) => el.offsetTop < top).pop() : ids.find((el) => el.offsetTop + el.offsetHeight > bottom)
    target?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
  }

  // Distance order: the light reaches the nearest rows first.
  const selectedIndex = rows.filter((r) => selected.has(r.id)).map((r) => r.id)
  const n = rows.length

  return (
    <div className="rl" data-armed={armed || undefined}>
      <div className="rl-card">
        <div className="rl-head">
          <div>
            <p className="rl-eyebrow">Inbox</p>
            <h2 className="rl-title">Messages</h2>
          </div>
          <span className="rl-readout" aria-hidden="true">
            {count} selected
          </span>
        </div>

        <div className="rl-frame">
          <ul
            className="rl-list"
            ref={listRef}
            onScroll={measure}
            aria-label="Messages"
            onKeyDown={(e) => {
              if (e.key === 'Escape' && armed) {
                setArmed(false)
                setLive('Delete cancelled.')
              }
            }}
          >
            {rows.map((r) => {
              const on = selected.has(r.id)
              const order = selectedIndex.length - 1 - selectedIndex.indexOf(r.id)
              return (
                <li
                  key={r.id}
                  className="rl-row"
                  data-on={on || undefined}
                  style={on ? ({ '--rl-d': `${Math.min(order * 28, 260)}ms` } as React.CSSProperties) : undefined}
                  ref={(el) => {
                    if (el) rowEls.current.set(r.id, el)
                    else rowEls.current.delete(r.id)
                  }}
                >
                  <label
                    className="rl-hit"
                    onClick={(e) => {
                      // Handle shift ranges ourselves; let the input reflect state.
                      e.preventDefault()
                      toggle(r.id, e.shiftKey)
                    }}
                  >
                    <input
                      type="checkbox"
                      className="rl-check"
                      checked={on}
                      onChange={() => {}}
                      onKeyDown={(e) => {
                        if (e.key === ' ') {
                          e.preventDefault()
                          toggle(r.id, e.shiftKey)
                        }
                      }}
                    />
                    <span className="rl-from">{r.from}</span>
                    <span className="rl-subject">{r.subject}</span>
                    <span className="rl-time">{r.time}</span>
                  </label>
                </li>
              )
            })}
            {rows.length === 0 && <li className="rl-empty">Inbox zero.</li>}
          </ul>

          {/* Rail: one glint per selected row, at its place in the list. */}
          <div className="rl-rail" aria-hidden="true">
            <span className="rl-thumb" style={{ top: `${view.top * 100}%`, height: `${view.size * 100}%` }} />
            {rows.map((r, i) =>
              selected.has(r.id) ? <span key={r.id} className="rl-glint" style={{ top: `${((i + 0.5) / n) * 100}%` }} /> : null,
            )}
          </div>

          <button type="button" className="rl-edge rl-edge-top" data-show={view.above > 0 || undefined} onClick={() => scrollToHidden('above')} tabIndex={view.above > 0 ? 0 : -1}>
            <span aria-hidden="true">↑</span> {view.above} selected above
          </button>
          <button type="button" className="rl-edge rl-edge-bottom" data-show={view.below > 0 || undefined} onClick={() => scrollToHidden('below')} tabIndex={view.below > 0 ? 0 : -1}>
            <span aria-hidden="true">↓</span> {view.below} selected below
          </button>
        </div>

        <div className="rl-bar">
          <button type="button" className="rl-ghost" onClick={() => { setSelected(new Set()); setArmed(false) }} disabled={count === 0}>
            Clear
          </button>
          <button type="button" className="rl-ghost" onClick={() => { setRows(makeRows()); setSelected(new Set(INITIAL)); setArmed(false); setLive('Restored the demo inbox.') }}>
            Reset demo
          </button>
          <button
            ref={btnRef}
            type="button"
            className="rl-delete"
            onClick={onDelete}
            onBlur={() => armed && setArmed(false)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && armed) {
                setArmed(false)
                setLive('Delete cancelled.')
              }
            }}
            disabled={count === 0}
            aria-describedby="rl-desc"
          >
            {armed ? `Delete ${count}?` : `Delete${count ? ` ${count}` : ''}`}
          </button>
        </div>
      </div>
      <p className="rl-hint" id="rl-desc">
        {armed ? 'Press again to delete. Lit rows are what goes.' : 'First press lights what it will delete · shift-click for a range'}
      </p>
      <p className="rl-sr" role="status">
        {live}
      </p>
    </div>
  )
}
