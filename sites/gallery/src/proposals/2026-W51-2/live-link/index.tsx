import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './styles.css'

type Link = 'connected' | 'reconnecting' | 'offline' | 'restored'

const MAX_DELAY = 8000
const backoff = (attempt: number) => Math.min(MAX_DELAY, 1000 * 2 ** (attempt - 1))

export default function LiveLink() {
  const [link, setLink] = useState<Link>('connected')
  const [latency, setLatency] = useState(42)
  const [pulse, setPulse] = useState(0)
  const [lastAt, setLastAt] = useState(() => performance.now())
  const [attempt, setAttempt] = useState(0)
  const [retry, setRetry] = useState<{ at: number; delay: number } | null>(null)
  const [progress, setProgress] = useState(0)
  const [queued, setQueued] = useState(0)
  const [flushing, setFlushing] = useState(0)
  const [offline, setOffline] = useState(false)
  const [details, setDetails] = useState(false)
  const [message, setMessage] = useState('')
  const [, setClock] = useState(0)
  const offlineRef = useRef(offline)
  offlineRef.current = offline
  const queuedRef = useRef(queued)
  queuedRef.current = queued
  const attemptTimer = useRef(0)
  const succeedOn = useRef(3)

  // Connected: messages arrive at irregular intervals, like a real channel.
  useEffect(() => {
    if (link !== 'connected' && link !== 'restored') return
    let t = 0
    const loop = () => {
      t = window.setTimeout(() => {
        setPulse((n) => n + 1)
        setLastAt(performance.now())
        setLatency(Math.round(28 + Math.random() * 60))
        loop()
      }, 400 + Math.random() * 1800)
    }
    loop()
    return () => window.clearTimeout(t)
  }, [link])

  // Backoff arc: progress toward the next attempt.
  useEffect(() => {
    if (!retry) return
    let raf = 0
    const tick = () => {
      setProgress(Math.min(1, (performance.now() - retry.at) / retry.delay))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [retry])

  // "Last message 1.2s ago" in the details line.
  useEffect(() => {
    if (!details) return
    const id = window.setInterval(() => setClock((n) => n + 1), 200)
    return () => window.clearInterval(id)
  }, [details])

  useEffect(() => () => window.clearTimeout(attemptTimer.current), [])

  const restore = (q: number) => {
    window.clearTimeout(attemptTimer.current)
    setRetry(null)
    setAttempt(0)
    setLink('restored')
    if (q > 0) setFlushing((n) => n + 1)
    setMessage(q ? `Back online, ${q} change${q === 1 ? '' : 's'} synced` : 'Back online')
    window.setTimeout(() => {
      setQueued(0)
      setLink((l) => (l === 'restored' ? 'connected' : l))
    }, 1600)
  }

  const scheduleAttempt = (n: number) => {
    window.clearTimeout(attemptTimer.current)
    const delay = backoff(n)
    setAttempt(n)
    setRetry({ at: performance.now(), delay })
    setProgress(0)
    attemptTimer.current = window.setTimeout(() => tryNow(n), delay)
  }

  const tryNow = (n: number) => {
    if (offlineRef.current) return
    if (n >= succeedOn.current) {
      restore(queuedRef.current)
      return
    }
    scheduleAttempt(n + 1)
  }

  const drop = () => {
    if (link === 'offline') return
    succeedOn.current = 3 + Math.floor(Math.random() * 2)
    setLink('reconnecting')
    setMessage('Connection lost, reconnecting')
    scheduleAttempt(1)
  }

  const setNetwork = (off: boolean) => {
    setOffline(off)
    offlineRef.current = off
    if (off) {
      window.clearTimeout(attemptTimer.current)
      setRetry(null)
      setLink('offline')
      setMessage('Offline. Changes will sync when you are back online')
    } else {
      succeedOn.current = 1
      setLink('reconnecting')
      setMessage('Network is back, reconnecting')
      scheduleAttempt(1)
    }
  }

  const edit = () => {
    if (link === 'connected' || link === 'restored') {
      setPulse((n) => n + 1)
      setLastAt(performance.now())
      return
    }
    setQueued((q) => q + 1)
    queuedRef.current += 1
  }

  const pressPill = () => {
    if (link === 'reconnecting') {
      // Retry now skips the rest of the wait; in the demo it connects.
      setMessage('Retrying now')
      succeedOn.current = attempt
      tryNow(attempt)
      return
    }
    setDetails((d) => !d)
  }

  const secondsLeft = retry ? Math.max(0, Math.ceil((retry.delay * (1 - progress)) / 1000)) : 0
  const label =
    link === 'connected'
      ? `Live · ${latency}ms`
      : link === 'restored'
        ? 'Back online'
        : link === 'reconnecting'
          ? `Retrying in ${secondsLeft}s`
          : 'Offline'
  const hint = link === 'reconnecting' ? `attempt ${attempt} · tap to retry now` : link === 'offline' ? 'waiting for network' : ''
  const ago = ((performance.now() - lastAt) / 1000).toFixed(1)

  return (
    <div className="ll">
      <div className="ll-card">
        <header className="ll-bar">
          <div className="ll-doc">
            <span className="ll-doc-icon" aria-hidden="true" />
            <div>
              <p className="ll-eyebrow">Doc</p>
              <h2 className="ll-title">Q1 planning</h2>
            </div>
          </div>
          <div className="ll-right">
            <span className="ll-faces" aria-label="3 people editing">
              <span style={{ '--ll-f': 25 } as CSSProperties}>AP</span>
              <span style={{ '--ll-f': 160 } as CSSProperties}>JM</span>
              <span style={{ '--ll-f': 285 } as CSSProperties}>RK</span>
            </span>
            <button
              type="button"
              className="ll-pill"
              data-link={link}
              onClick={pressPill}
              aria-describedby="ll-hint"
              aria-expanded={link === 'reconnecting' ? undefined : details}
              style={{ '--ll-p': progress } as CSSProperties}
            >
              <span className="ll-lamp" aria-hidden="true">
                <span className="ll-arc" />
                <span className="ll-core" key={link === 'connected' ? pulse : 'still'} />
              </span>
              <span className="ll-label">{label}</span>
              {queued > 0 && (
                <span className={`ll-queue${link === 'restored' ? ' is-flushing' : ''}`} key={flushing} aria-label={`${queued} queued`}>
                  {Array.from({ length: Math.min(queued, 5) }, (_, i) => (
                    <i key={i} style={{ '--ll-i': i } as CSSProperties} />
                  ))}
                  {queued > 5 && <b>+{queued - 5}</b>}
                </span>
              )}
              {(link === 'connected' || link === 'restored') && pulse > 0 && (
                <span className="ll-sweep" key={pulse} aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        <p id="ll-hint" className={`ll-hint-line${hint ? ' is-shown' : ''}`}>
          {hint || ' '}
        </p>

        <div className={`ll-details${details && link !== 'reconnecting' ? ' is-open' : ''}`}>
          <div className="ll-details-inner">
            <dl>
              <div>
                <dt>Round trip</dt>
                <dd>{link === 'offline' ? '·' : `${latency}ms`}</dd>
              </div>
              <div>
                <dt>Last message</dt>
                <dd>{ago}s ago</dd>
              </div>
              <div>
                <dt>Queued</dt>
                <dd>{queued}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="ll-page" aria-hidden="true">
          <i style={{ width: '82%' }} />
          <i style={{ width: '64%' }} />
          <i style={{ width: '90%' }} />
          <i style={{ width: '48%' }} />
        </div>
      </div>

      <div className="ll-controls">
        <button type="button" className="ll-btn ll-btn-primary" onClick={edit}>
          Make an edit
        </button>
        <button type="button" className="ll-btn" onClick={drop} disabled={link !== 'connected'}>
          Drop connection
        </button>
        <label className="ll-check">
          <input type="checkbox" checked={offline} onChange={(e) => setNetwork(e.target.checked)} />
          Network offline
        </label>
      </div>
      <p className="ll-hint">
        Watch the pill pulse with each message. Drop the connection to see the backoff arc, or go offline and make edits:
        they queue in the pill and flush when you come back.
      </p>

      <div role="status" className="ll-sr">
        {message}
      </div>
    </div>
  )
}
