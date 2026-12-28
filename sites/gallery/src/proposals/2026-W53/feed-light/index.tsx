import { useEffect, useRef, useState } from 'react'
import './styles.css'

// Feed light. A master switch feeds current down a wire to the child
// switches that follow it. Children set by hand sit on a broken stub;
// required ones are fed from their own source. The current front passes
// each follower in turn, and that is when it flips.

type Mode = 'follow' | 'own' | 'required'
interface Child {
  id: string
  label: string
  hint: string
  mode: Mode
  /** Only used when mode is 'own'. */
  own: boolean
}

const START: Child[] = [
  { id: 'mentions', label: 'Mentions', hint: 'When someone @mentions you', mode: 'follow', own: true },
  { id: 'comments', label: 'Comments', hint: 'Replies on your threads', mode: 'follow', own: true },
  { id: 'digest', label: 'Weekly digest', hint: 'Monday summary', mode: 'own', own: false },
  { id: 'invites', label: 'Invites', hint: 'Added to a project', mode: 'follow', own: true },
  { id: 'security', label: 'Security alerts', hint: 'New sign-ins, password changes', mode: 'required', own: true },
]

const STEP = 90 // ms for the current to pass one row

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

function Switch({
  on,
  label,
  onClick,
  disabled,
  describedBy,
  delay,
}: {
  on: boolean
  label: string
  onClick?: () => void
  disabled?: boolean
  describedBy?: string
  delay?: number
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      aria-describedby={describedBy}
      aria-disabled={disabled || undefined}
      className="fd-switch"
      data-on={on || undefined}
      onClick={disabled ? undefined : onClick}
      style={{ '--fd-d': `${delay ?? 0}ms` } as React.CSSProperties}
    >
      <span className="fd-thumb" aria-hidden="true" />
    </button>
  )
}

export default function Prototype() {
  const reduced = usePrefersReducedMotion()
  const [master, setMaster] = useState(true)
  const [kids, setKids] = useState<Child[]>(START)
  const [live, setLive] = useState('')
  const [sparks, setSparks] = useState<Record<string, number>>({})
  const [flowing, setFlowing] = useState(false)
  const flowTimer = useRef(0)

  useEffect(() => () => clearTimeout(flowTimer.current), [])

  const value = (c: Child) => (c.mode === 'follow' ? master : c.mode === 'required' ? true : c.own)
  const followers = kids.filter((c) => c.mode === 'follow')

  const flipMaster = () => {
    const next = !master
    setMaster(next)
    setFlowing(true)
    clearTimeout(flowTimer.current)
    flowTimer.current = window.setTimeout(() => setFlowing(false), STEP * kids.length + 300)
    const names = followers.map((c) => c.label).join(', ')
    const own = kids.filter((c) => c.mode === 'own').map((c) => c.label)
    const req = kids.filter((c) => c.mode === 'required').map((c) => c.label)
    setLive(
      `Email notifications ${next ? 'on' : 'off'}. ${followers.length ? `Turned ${next ? 'on' : 'off'} ${names}.` : 'No settings follow it.'}` +
        (own.length ? ` ${own.join(', ')} keep${own.length === 1 ? 's' : ''} ${own.length === 1 ? 'its' : 'their'} own setting.` : '') +
        (req.length ? ` ${req.join(', ')} ${req.length === 1 ? 'is' : 'are'} required.` : ''),
    )
  }

  const flipChild = (c: Child) => {
    // Touching a follower detaches it: it keeps the value you chose.
    const nextVal = !value(c)
    setKids((ks) => ks.map((k) => (k.id === c.id ? { ...k, mode: 'own', own: nextVal } : k)))
    if (c.mode === 'follow') {
      setSparks((s) => ({ ...s, [c.id]: (s[c.id] ?? 0) + 1 }))
      setLive(`${c.label} ${nextVal ? 'on' : 'off'}. It no longer follows Email notifications.`)
    } else {
      setLive(`${c.label} ${nextVal ? 'on' : 'off'}.`)
    }
  }

  const follow = (c: Child) => {
    setKids((ks) => ks.map((k) => (k.id === c.id ? { ...k, mode: 'follow' } : k)))
    setLive(`${c.label} follows Email notifications again, ${master ? 'on' : 'off'}.`)
  }

  const fed = followers.length
  // The wire below the last follower carries nothing; light it only as far
  // as the last child that follows.
  const lastFollow = kids.reduce((n, c, i) => (c.mode === 'follow' ? i : n), -1)

  return (
    <div className="fd" data-master={master || undefined} data-flowing={flowing || undefined} data-reduced={reduced || undefined}>
      <div className="fd-card">
        <div className="fd-head">
          <p className="fd-eyebrow">Settings · Notifications</p>
          <h2 className="fd-title">Email</h2>
        </div>

        <div className="fd-group">
          <div className="fd-row fd-master">
            <div className="fd-text">
              <span className="fd-label" id="fd-master-label">
                Email notifications
              </span>
              <span className="fd-hint" id="fd-master-hint">
                feeds {fed} of {kids.length}
              </span>
            </div>
            <Switch on={master} label="Email notifications" onClick={flipMaster} describedBy="fd-master-hint" />
          </div>

          <ul
            className="fd-kids"
            style={
              {
                '--fd-reach': lastFollow < 0 ? '100%' : `${100 - ((lastFollow + 0.5) / kids.length) * 100}%`,
                '--fd-run': `${STEP * (lastFollow + 1)}ms`,
              } as React.CSSProperties
            }
          >
            {/* The bus: the dim wire, plus the lit current clipped to how far it reaches. */}
            <span className="fd-bus" aria-hidden="true" />
            <span className="fd-bus fd-bus-lit" aria-hidden="true" />

            {kids.map((c, i) => {
              const v = value(c)
              const hintId = `fd-${c.id}-hint`
              return (
                <li key={c.id} className="fd-row fd-kid" data-mode={c.mode} data-v={v || undefined}>
                  <span className="fd-stub" aria-hidden="true" style={{ '--fd-d': `${i * STEP}ms` } as React.CSSProperties}>
                    {c.mode === 'own' && <span className="fd-gap" key={sparks[c.id] ?? 0} data-spark={sparks[c.id] ? true : undefined} />}
                    {c.mode === 'required' && <span className="fd-source" />}
                  </span>
                  <div className="fd-text">
                    <span className="fd-label">{c.label}</span>
                    <span className="fd-hint" id={hintId}>
                      {c.mode === 'follow' ? `follows · ${c.hint}` : c.mode === 'own' ? 'your setting' : 'required · always on'}
                    </span>
                  </div>
                  {c.mode === 'own' && (
                    <button type="button" className="fd-follow" onClick={() => follow(c)}>
                      Follow
                    </button>
                  )}
                  <Switch
                    on={v}
                    label={c.label}
                    onClick={() => flipChild(c)}
                    disabled={c.mode === 'required'}
                    describedBy={hintId}
                    delay={c.mode === 'follow' && flowing && !reduced ? i * STEP + 40 : 0}
                  />
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      <p className="fd-hint-line" aria-hidden="true">
        flip the master · tap a child to give it its own setting
      </p>
      <p className="fd-sr" role="status">
        {live}
      </p>
    </div>
  )
}
