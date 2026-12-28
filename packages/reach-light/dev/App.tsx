import { useState } from 'react'
import { ReachButton, ReachLight, ReachScroll } from '../src'

const ROWS = Array.from({ length: 30 }, (_, i) => ({ id: i + 1, title: `File ${String(i + 1).padStart(2, '0')}.pdf` }))

export function App() {
  const [rows, setRows] = useState(ROWS)
  const [selected, setSelected] = useState<Set<number>>(new Set([2, 3, 18, 27]))
  const [fail, setFail] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const record = (message: string) => setLog((prev) => [message, ...prev].slice(0, 5))

  const toggle = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <div
      style={{
        fontFamily: 'system-ui, sans-serif',
        padding: 40,
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        maxWidth: 440,
        background: '#111',
        color: '#eee',
        minHeight: '100vh',
      }}
    >
      <h1>reach-light dev harness</h1>
      <label>
        <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} /> onConfirm rejects
      </label>
      <ReachLight
        selected={selected}
        noun="file"
        onArmedChange={(a) => record(a ? 'armed' : 'disarmed')}
        onConfirm={async (keys) => {
          await new Promise((r) => setTimeout(r, 400))
          if (fail) {
            record('confirm failed')
            throw new Error('nope')
          }
          setRows((r) => r.filter((x) => !keys.includes(String(x.id))))
          setSelected(new Set())
          record(`deleted ${keys.join(', ')}`)
        }}
      >
        <ReachScroll style={{ height: 300, border: '1px solid #333', borderRadius: 12 }}>
          <ul style={{ listStyle: 'none', margin: 0, padding: 4 }}>
            {rows.map((r) => (
              <li key={r.id} data-reach-key={r.id} style={{ padding: '10px 12px' }}>
                <label style={{ display: 'flex', gap: 8 }}>
                  <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggle(r.id)} />
                  {r.title}
                </label>
              </li>
            ))}
          </ul>
        </ReachScroll>
        <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
          <ReachButton>Delete</ReachButton>
        </div>
      </ReachLight>
      <section>
        <h3>Event log</h3>
        <ul>
          {log.map((entry, index) => (
            <li key={index}>{entry}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
