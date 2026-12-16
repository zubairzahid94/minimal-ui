import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './styles.css'

type Phase = 'idle' | 'pending' | 'saved' | 'failed'

// Light rises toward the arrow on 1 - e^(-t / TAU) while the vote is out and
// only reaches the top when the server answers.
const TAU = 420
const WAITING = 0.72

const ITEMS = [
  { id: 'dark', title: 'Dark mode for the mobile app', meta: 'Planned · 41 comments', votes: 412 },
  { id: 'csv', title: 'Export invoices as CSV', meta: 'Under review · 18 comments', votes: 187 },
  { id: 'sso', title: 'SAML single sign-on', meta: 'Open · 9 comments', votes: 96 },
]

interface Net {
  slow: boolean
  takeFailure: () => boolean
}

function Row({
  item,
  net,
  remote,
  announce,
}: {
  item: (typeof ITEMS)[number]
  net: Net
  remote: number
  announce: (s: string) => void
}) {
  const [voted, setVoted] = useState(false)
  const [phase, setPhase] = useState<Phase>('idle')
  const [fill, setFill] = useState(0)
  const [settling, setSettling] = useState(true)
  const [latch, setLatch] = useState(0)
  const [flash, setFlash] = useState(0)
  const [source, setSource] = useState<'self' | 'remote' | null>(null)
  const committed = useRef(false)
  const fillRef = useRef(0)
  const req = useRef(0)
  const intended = useRef(false)

  useEffect(() => () => void req.current++, [])

  // Someone else voted: the number moves, with a faint pulse and no light.
  const firstRemote = useRef(remote)
  useEffect(() => {
    if (remote !== firstRemote.current) setSource('remote')
  }, [remote])

  const count = item.votes + remote + (voted ? 1 : 0)

  const send = (next: boolean) => {
    const id = ++req.current
    intended.current = next
    setSource('self')
    setVoted(next)
    setPhase('pending')
    setSettling(false)
    const from = fillRef.current
    const goal = next ? WAITING : 1 - WAITING
    const latency = (net.slow ? 2400 : 800) + Math.random() * 250
    const fail = net.takeFailure()
    const t0 = performance.now()
    const step = () => {
      if (req.current !== id) return
      const t = performance.now() - t0
      fillRef.current = from + (goal - from) * (1 - Math.exp(-t / TAU))
      setFill(fillRef.current)
      if (t < latency) {
        requestAnimationFrame(step)
        return
      }
      setSettling(true)
      if (fail) {
        setSource('self')
        setVoted(committed.current)
        fillRef.current = committed.current ? 1 : 0
        setFill(fillRef.current)
        setPhase('failed')
        setFlash((n) => n + 1)
        announce(`Couldn't ${next ? 'vote for' : 'remove your vote from'} ${item.title}`)
        return
      }
      committed.current = next
      fillRef.current = next ? 1 : 0
      setFill(fillRef.current)
      setPhase('saved')
      if (next) setLatch((n) => n + 1)
      announce(next ? `Voted for ${item.title}` : `Vote removed from ${item.title}`)
      window.setTimeout(() => req.current === id && setPhase('idle'), 1800)
    }
    requestAnimationFrame(step)
  }

  return (
    <li className={`vb-row is-${phase}`}>
      <button
        type="button"
        className={`vb-btn${voted ? ' is-voted' : ''}${settling ? ' is-settling' : ''}`}
        aria-pressed={voted}
        aria-busy={phase === 'pending' || undefined}
        aria-label={`Upvote ${item.title}, ${count} votes`}
        onClick={() => send(!voted)}
        style={{ '--vb-f': fill } as CSSProperties}
      >
        <span className="vb-light" aria-hidden="true" />
        {flash > 0 && <span key={flash} className="vb-flash" aria-hidden="true" onAnimationEnd={() => setFlash(0)} />}
        {latch > 0 && voted && <span key={latch} className="vb-latch" aria-hidden="true" onAnimationEnd={() => setLatch(0)} />}
        <svg className="vb-arrow" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 3.2 13 9.4H9.9V13H6.1V9.4H3L8 3.2Z" />
        </svg>
        <span className="vb-count" key={count} data-source={source ?? undefined}>
          {count}
        </span>
      </button>
      <div className="vb-text">
        <span className="vb-title">{item.title}</span>
        <span className="vb-meta">{item.meta}</span>
        <span className="vb-status">
          {phase === 'pending' ? 'Saving vote' : phase === 'saved' ? (voted ? 'Vote saved' : 'Vote removed') : ''}
          {phase === 'failed' && (
            <>
              Couldn’t save · reverted
              <button type="button" className="vb-retry" onClick={() => send(intended.current)}>
                Retry
              </button>
            </>
          )}
        </span>
      </div>
    </li>
  )
}

export default function VoteButton() {
  const [slow, setSlow] = useState(false)
  const [failNext, setFailNext] = useState(false)
  const failRef = useRef(failNext)
  failRef.current = failNext
  const [remote, setRemote] = useState<Record<string, number>>({ dark: 0, csv: 0, sso: 0 })
  const [message, setMessage] = useState('')

  // Other people voting, every 2 to 5 seconds.
  useEffect(() => {
    let t = 0
    const loop = () => {
      t = window.setTimeout(() => {
        if (!document.hidden) {
          const id = ITEMS[Math.floor(Math.random() * ITEMS.length)].id
          setRemote((r) => ({ ...r, [id]: r[id] + 1 }))
        }
        loop()
      }, 2000 + Math.random() * 3000)
    }
    loop()
    return () => window.clearTimeout(t)
  }, [])

  const net: Net = {
    slow,
    takeFailure: () => {
      if (!failRef.current) return false
      failRef.current = false
      setFailNext(false)
      return true
    },
  }

  return (
    <div className="vb">
      <div className="vb-card">
        <header className="vb-head">
          <p className="vb-eyebrow">Roadmap</p>
          <h2 className="vb-heading">Feature requests</h2>
        </header>
        <ul className="vb-list">
          {ITEMS.map((item) => (
            <Row key={item.id} item={item} net={net} remote={remote[item.id]} announce={setMessage} />
          ))}
        </ul>
      </div>

      <div className="vb-controls">
        <label className="vb-check">
          <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} />
          Slow network
        </label>
        <label className="vb-check">
          <input type="checkbox" checked={failNext} onChange={(e) => setFailNext(e.target.checked)} />
          Fail the next vote
        </label>
      </div>
      <p className="vb-hint">
        Tap a vote: the count goes up at once and the light rises until the server answers. Other people’s votes tick the
        number with a faint pulse only.
      </p>

      <div role="status" className="vb-sr">
        {message}
      </div>
    </div>
  )
}
