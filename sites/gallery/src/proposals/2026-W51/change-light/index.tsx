import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import './styles.css'

type FieldId = 'name' | 'email' | 'tz' | 'bio'

interface Field {
  id: FieldId
  label: string
  kind: 'text' | 'email' | 'select' | 'textarea'
  options?: string[]
  autoComplete?: string
}

const FIELDS: Field[] = [
  { id: 'name', label: 'Display name', kind: 'text', autoComplete: 'name' },
  { id: 'email', label: 'Email', kind: 'email', autoComplete: 'email' },
  { id: 'tz', label: 'Time zone', kind: 'select', options: ['Europe/London', 'America/New_York', 'Asia/Karachi', 'Asia/Tokyo'] },
  { id: 'bio', label: 'Bio', kind: 'textarea' },
]

const INITIAL: Record<FieldId, string> = {
  name: 'Ada Park',
  email: 'ada@studio.dev',
  tz: 'Europe/London',
  bio: 'Designs tools for people who make things.',
}

const FLIGHT_MS = 520

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}

const centre = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 })

export default function ChangeLight() {
  const reduced = usePrefersReducedMotion()
  const [saved, setSaved] = useState(INITIAL)
  const [values, setValues] = useState(INITIAL)
  const [landed, setLanded] = useState<Record<FieldId, boolean>>({ name: false, email: false, tz: false, bio: false })
  const [phase, setPhase] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [committing, setCommitting] = useState(false)
  const [flash, setFlash] = useState(0)
  const [message, setMessage] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const markRefs = useRef<Partial<Record<FieldId, HTMLSpanElement | null>>>({})
  const socketRefs = useRef<Partial<Record<FieldId, HTMLSpanElement | null>>>({})
  const inputRefs = useRef<Partial<Record<FieldId, HTMLElement | null>>>({})
  const prevDirty = useRef<Record<FieldId, boolean>>({ name: false, email: false, tz: false, bio: false })
  const commitRef = useRef(false)
  const flightId = useRef<Record<FieldId, number>>({ name: 0, email: 0, tz: 0, bio: 0 })

  const dirty = Object.fromEntries(FIELDS.map((f) => [f.id, values[f.id] !== saved[f.id]])) as Record<FieldId, boolean>
  const count = FIELDS.filter((f) => dirty[f.id]).length

  // A spark of light between a field's gutter and its socket in the Save
  // button. x eases in and out; y falls with gravity going down (ease-in)
  // and is thrown going up (ease-out), so the path arcs.
  const fly = (id: FieldId, dir: 'in' | 'out', delay: number, done: () => void) => {
    const overlay = overlayRef.current
    const mark = markRefs.current[id]
    const socket = socketRefs.current[id]
    if (reduced || !overlay || !mark || !socket) {
      done()
      return
    }
    const base = overlay.getBoundingClientRect()
    const a = centre(mark.getBoundingClientRect())
    const b = centre(socket.getBoundingClientRect())
    const from = dir === 'in' ? a : b
    const to = dir === 'in' ? b : a
    const outer = document.createElement('span')
    outer.className = 'cl-spark-x'
    outer.style.left = `${from.x - base.left}px`
    outer.style.top = `${from.y - base.top}px`
    const inner = document.createElement('span')
    inner.className = 'cl-spark'
    outer.appendChild(inner)
    overlay.appendChild(outer)
    const opts: KeyframeAnimationOptions = { duration: FLIGHT_MS, delay, fill: 'both' }
    outer.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${to.x - from.x}px)` }], {
      ...opts,
      easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
    })
    const fall = inner.animate(
      [
        { transform: 'translateY(0) scale(1)', opacity: 1 },
        { transform: `translateY(${to.y - from.y}px) scale(0.75)`, opacity: 0.9 },
      ],
      { ...opts, easing: dir === 'in' ? 'cubic-bezier(0.55, 0, 1, 0.45)' : 'cubic-bezier(0, 0.55, 0.45, 1)' },
    )
    const finish = () => {
      outer.remove()
      done()
    }
    fall.onfinish = finish
    fall.oncancel = finish
  }

  // Watch each field's dirty flag and send light when it flips.
  useEffect(() => {
    let order = 0
    for (const f of FIELDS) {
      const was = prevDirty.current[f.id]
      const now = dirty[f.id]
      if (was === now) continue
      prevDirty.current[f.id] = now
      const fid = ++flightId.current[f.id]
      if (now) {
        fly(f.id, 'in', order++ * 60, () => {
          if (flightId.current[f.id] === fid) setLanded((l) => ({ ...l, [f.id]: true }))
        })
      } else if (commitRef.current) {
        // Saved: the light is spent in the button, nothing flies back.
        setLanded((l) => ({ ...l, [f.id]: false }))
      } else {
        setLanded((l) => ({ ...l, [f.id]: false }))
        fly(f.id, 'out', order++ * 60, () => {})
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values, saved])

  // Announce the count once typing settles, not on every key.
  useEffect(() => {
    if (phase !== 'idle') return
    const t = window.setTimeout(() => setMessage(count ? `${count} unsaved change${count === 1 ? '' : 's'}` : ''), 600)
    return () => window.clearTimeout(t)
  }, [count, phase])

  const save = () => {
    if (!count || phase === 'saving') return
    setPhase('saving')
    setMessage(`Saving ${count} change${count === 1 ? '' : 's'}`)
    const snapshot = values
    const n = count
    window.setTimeout(() => {
      commitRef.current = true
      setCommitting(true)
      setFlash((x) => x + 1)
      setSaved(snapshot)
      setPhase('saved')
      setMessage(`Saved ${n} change${n === 1 ? '' : 's'}`)
      window.setTimeout(() => {
        commitRef.current = false
        setCommitting(false)
      }, 700)
      window.setTimeout(() => setPhase((p) => (p === 'saved' ? 'idle' : p)), 1800)
    }, 900)
  }

  const discard = () => {
    if (!count || phase === 'saving') return
    setValues(saved)
    setMessage('Changes discarded')
  }

  const revert = (id: FieldId) => {
    setValues((v) => ({ ...v, [id]: saved[id] }))
    inputRefs.current[id]?.focus()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault()
      save()
    }
  }

  const label = phase === 'saving' ? 'Saving' : phase === 'saved' ? 'Saved' : 'Save'
  const summary =
    phase === 'saving'
      ? 'Saving…'
      : count
        ? `${count} unsaved`
        : phase === 'saved'
          ? 'All saved'
          : 'No changes'

  return (
    <div ref={rootRef} className={`cl${committing ? ' is-committing' : ''}`} onKeyDown={onKeyDown}>
      <form
        className="cl-card"
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <header className="cl-head">
          <p className="cl-eyebrow">Account</p>
          <h2 className="cl-title">Profile</h2>
        </header>

        <div className="cl-fields">
          {FIELDS.map((f, i) => {
            const id = `cl-${f.id}`
            const common = {
              id,
              name: f.id,
              value: values[f.id],
              className: 'cl-input',
              'aria-describedby': dirty[f.id] ? `${id}-state` : undefined,
            }
            const setRef = (el: HTMLElement | null) => {
              inputRefs.current[f.id] = el
            }
            const set = (v: string) => setValues((cur) => ({ ...cur, [f.id]: v }))
            return (
              <div
                key={f.id}
                className={`cl-field${dirty[f.id] ? ' is-dirty' : ''}`}
                style={{ '--cl-i': i } as CSSProperties}
              >
                <div className="cl-label-row">
                  <label htmlFor={id} className="cl-label">
                    {f.label}
                  </label>
                  <span id={`${id}-state`} className="cl-sr">
                    {dirty[f.id] ? 'Changed, not saved' : ''}
                  </span>
                  {dirty[f.id] && phase !== 'saving' && (
                    <button type="button" className="cl-revert" onClick={() => revert(f.id)}>
                      Revert<span className="cl-sr"> {f.label}</span>
                    </button>
                  )}
                </div>
                <div className="cl-control">
                  <span
                    className="cl-mark"
                    aria-hidden="true"
                    ref={(el) => {
                      markRefs.current[f.id] = el
                    }}
                  />
                  {f.kind === 'select' ? (
                    <select {...common} ref={setRef} onChange={(e) => set(e.target.value)}>
                      {f.options!.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : f.kind === 'textarea' ? (
                    <textarea
                      {...common}
                      ref={setRef}
                      rows={2}
                      onChange={(e) => set(e.target.value)}
                    />
                  ) : (
                    <input
                      {...common}
                      ref={setRef}
                      type={f.kind}
                      autoComplete={f.autoComplete}
                      onChange={(e) => set(e.target.value)}
                    />
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="cl-bar">
          <span className="cl-summary">{summary}</span>
          <button type="button" className="cl-discard" onClick={discard} disabled={!count || phase === 'saving'}>
            Discard
          </button>
          <button
            type="submit"
            className={`cl-save is-${phase}`}
            disabled={!count && phase === 'idle'}
            aria-label={count ? `Save ${count} change${count === 1 ? '' : 's'}` : label}
          >
            <span className="cl-sockets" aria-hidden="true">
              {FIELDS.map((f) => (
                <span
                  key={f.id}
                  className={`cl-socket${landed[f.id] ? ' is-lit' : ''}`}
                  ref={(el) => {
                    socketRefs.current[f.id] = el
                  }}
                />
              ))}
              {flash > 0 && <span key={flash} className="cl-burst" />}
            </span>
            <span className="cl-save-labels">
              {(['Save', 'Saving', 'Saved'] as const).map((l) => (
                <span key={l} className={`cl-save-label${l === label ? '' : ' is-hidden'}`}>
                  {l}
                </span>
              ))}
            </span>
          </button>
        </div>
      </form>

      <div ref={overlayRef} className="cl-overlay" aria-hidden="true" />

      <p className="cl-hint">
        Edit any field: its gutter lights and a spark drops into Save, one socket per field. Revert, Discard or Save (Cmd or
        Ctrl+S) to see the light go home or get spent.
      </p>

      <div role="status" className="cl-sr">
        {message}
      </div>
    </div>
  )
}
