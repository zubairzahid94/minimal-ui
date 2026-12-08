import { useState } from 'react'
import { LimitGlow } from '../src/LimitGlow'

const SAMPLE =
  'Shipping today: the new billing page is live for every workspace. Invoices now group by project, and you can download a year of them at once.'

export function App() {
  const [dark, setDark] = useState(SAMPLE)
  const [light, setLight] = useState('')
  const [log, setLog] = useState<string[]>([])

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 40, display: 'grid', gap: 32, maxWidth: 520 }}>
      <h1>limit-glow dev harness</h1>

      <section style={{ background: '#0a0a0a', padding: 24, borderRadius: 16 }}>
        <LimitGlow
          max={140}
          value={dark}
          onChange={(e) => setDark(e.target.value)}
          placeholder="What shipped today?"
          aria-label="New post"
          onLimitChange={(s) => setLog((l) => [`${s.band} (${s.remaining})`, ...l].slice(0, 6))}
          footer={(s) => (
            <div style={{ display: 'flex', justifyContent: 'flex-end', padding: 8, color: '#aaa' }}>{s.remaining}</div>
          )}
        />
      </section>

      <section style={{ background: '#f4f4f4', padding: 24, borderRadius: 16 }}>
        <LimitGlow
          theme="light"
          max={60}
          value={light}
          onChange={(e) => setLight(e.target.value)}
          placeholder="Push notification text"
          aria-label="Notification"
          rows={2}
        />
      </section>

      <ul>
        {log.map((entry, i) => (
          <li key={i}>{entry}</li>
        ))}
      </ul>
    </div>
  )
}
