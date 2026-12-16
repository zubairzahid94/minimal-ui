import { useEffect, useId, useRef, useState } from 'react'
import { SyncSwitch, type SyncStatus } from 'sync-switch'
import { fakeSave, readout } from './network'

const ROWS = [
  { label: 'Weekly digest', description: 'A summary of activity every Monday', initial: true },
  { label: 'Login alerts', description: 'Email me when a new device signs in', initial: false },
  { label: 'Public profile', description: 'Anyone with the link can see your work', initial: false },
]

export function LiveDemo() {
  const [slow, setSlow] = useState(false)
  const [failNext, setFailNext] = useState(false)
  const failRef = useRef(failNext)
  failRef.current = failNext

  // The next save fails once, then the box clears itself.
  const save = () => {
    const fail = failRef.current
    if (fail) {
      failRef.current = false
      setFailNext(false)
    }
    return fakeSave(slow ? 2400 : 850, fail)
  }

  return (
    <div className="ssp-demo">
      <div className="ssp-card">
        <header className="ssp-head">
          <p className="ssp-eyebrow">Settings</p>
          <h2 className="ssp-title">Notifications and privacy</h2>
        </header>
        <ul className="ssp-list">
          {ROWS.map((r) => (
            <Row key={r.label} {...r} save={save} />
          ))}
        </ul>
      </div>

      <div className="ssp-controls">
        <label className="ssp-check">
          <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} />
          Slow network
        </label>
        <label className="ssp-check">
          <input type="checkbox" checked={failNext} onChange={(e) => setFailNext(e.target.checked)} />
          Fail the next save
        </label>
      </div>
    </div>
  )
}

function Row({
  label,
  description,
  initial,
  save,
}: {
  label: string
  description: string
  initial: boolean
  save: () => Promise<void>
}) {
  const id = useId()
  const [status, setStatus] = useState<SyncStatus | null>(null)
  const [elapsed, setElapsed] = useState(0)

  // A live timer while the save is out, for the readout.
  useEffect(() => {
    if (status?.phase !== 'pending' || status.startedAt === undefined) return
    const t0 = status.startedAt
    let raf = 0
    const tick = () => {
      setElapsed(performance.now() - t0)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [status])

  const phase = status?.phase ?? 'idle'
  const text = phase === 'pending' ? `Saving · ${(elapsed / 1000).toFixed(1)}s` : readout(phase, status?.duration)

  return (
    <li className="ssp-row" data-phase={phase}>
      <div className="ssp-text">
        <span className="ssp-label" id={`${id}-label`}>
          {label}
        </span>
        <span className="ssp-desc" id={`${id}-desc`}>
          {description}
        </span>
        <span className="ssp-status-wrap">
          <span className="ssp-status">
            <span>{text || ' '}</span>
            {phase === 'failed' && status?.retry && (
              <button type="button" className="ssp-retry" onClick={status.retry}>
                Retry
              </button>
            )}
          </span>
        </span>
      </div>
      <SyncSwitch
        label={label}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-desc`}
        defaultChecked={initial}
        onCheckedChange={save}
        onStatusChange={setStatus}
      />
    </li>
  )
}
