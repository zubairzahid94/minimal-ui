import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './styles.css'

// Demo waits; a real app would use its server's (often 30, 60, 120 s).
const WAITS = [8, 16, 32]

type Phase = 'charging' | 'ready' | 'sending' | 'sent'

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export default function RechargeButton() {
  const [phase, setPhase] = useState<Phase>('charging')
  const [round, setRound] = useState(0) // how many resends so far
  const [startedAt, setStartedAt] = useState(() => performance.now())
  const [charge, setCharge] = useState(0)
  const [flicker, setFlicker] = useState(0)
  const [flare, setFlare] = useState(0)
  const [note, setNote] = useState('')
  const [message, setMessage] = useState('')
  const [code, setCode] = useState('')
  const wait = WAITS[Math.min(round, WAITS.length - 1)]
  const next = WAITS[Math.min(round + 1, WAITS.length - 1)]
  const noteTimer = useRef(0)

  // Charge from the real clock, so a hidden tab comes back at the right level.
  useEffect(() => {
    if (phase !== 'charging' && phase !== 'sent') return
    let raf = 0
    const tick = () => {
      const c = Math.min(1, (performance.now() - startedAt) / (wait * 1000))
      setCharge(c)
      if (c >= 1) {
        setPhase('ready')
        setFlare((n) => n + 1)
        setMessage('You can resend the code now')
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [phase, startedAt, wait])

  useEffect(() => () => window.clearTimeout(noteTimer.current), [])

  const left = Math.max(0, Math.ceil(wait * (1 - charge)))

  const press = () => {
    if (phase === 'charging' || phase === 'sent') {
      // Early press: say how long, do not just sit there disabled.
      setFlicker((n) => n + 1)
      const text = `Available in ${left}s`
      setNote(text)
      setMessage(text)
      window.clearTimeout(noteTimer.current)
      noteTimer.current = window.setTimeout(() => setNote(''), 1800)
      return
    }
    if (phase !== 'ready') return
    setPhase('sending')
    setMessage('Sending a new code')
    window.setTimeout(() => {
      setRound((r) => r + 1)
      setStartedAt(performance.now())
      setCharge(0)
      setPhase('sent')
      setMessage('New code sent')
      window.setTimeout(() => setPhase((p) => (p === 'sent' ? 'charging' : p)), 1400)
    }, 700)
  }

  const ready = phase === 'ready'
  const label =
    phase === 'ready'
      ? 'Resend code'
      : phase === 'sending'
        ? 'Sending…'
        : phase === 'sent'
          ? 'Code sent'
          : `Resend in ${mmss(left)}`
  const shown = phase === 'sending' ? 0 : charge

  return (
    <div className="rb">
      <div className="rb-card">
        <header className="rb-head">
          <p className="rb-eyebrow">Verify</p>
          <h2 className="rb-title">Check your phone</h2>
          <p className="rb-sub">Enter the 6-digit code we sent to •••• 4821.</p>
        </header>

        <div className="rb-body">
          <label className="rb-sr" htmlFor="rb-code">
            Verification code
          </label>
          <input
            id="rb-code"
            className="rb-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          />
          <button type="button" className="rb-verify" disabled={code.length < 6}>
            Verify
          </button>

          <button
            type="button"
            className={`rb-resend is-${phase}`}
            aria-disabled={!ready || undefined}
            aria-describedby="rb-meta"
            onClick={press}
            style={{ '--rb-c': shown } as CSSProperties}
          >
            <span className="rb-charge" aria-hidden="true">
              <span className="rb-edge" />
            </span>
            {flicker > 0 && <span className="rb-flicker" key={flicker} aria-hidden="true" />}
            {flare > 0 && ready && <span className="rb-flare" key={flare} aria-hidden="true" />}
            {/* Two copies of the label: light text on the empty part, dark
                text on the charged part, split exactly at the charge edge. */}
            <span className="rb-label">{label}</span>
            <span className="rb-label rb-label-lit" aria-hidden="true">
              {label}
            </span>
          </button>

          <p id="rb-meta" className="rb-meta">
            <span className={`rb-note${note ? ' is-shown' : ''}`}>{note || ' '}</span>
            <span>
              {round > 0 ? `Sent ${round + 1} times · ` : ''}next wait {next}s
            </span>
          </p>
        </div>
      </div>
      <p className="rb-hint">
        Tap Resend early to see it answer; let it charge, then resend and watch the next wait grow ({WAITS.join(', ')}s here).
      </p>

      <div role="status" className="rb-sr">
        {message}
      </div>
    </div>
  )
}
