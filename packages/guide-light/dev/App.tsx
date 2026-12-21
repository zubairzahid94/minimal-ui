import { useState } from 'react'
import { GuideField, GuideLight, GuideSubmit } from '../src'

const input = {
  display: 'block',
  width: '100%',
  height: 40,
  padding: '0 10px',
  borderRadius: 8,
  border: '1px solid #444',
  background: '#111',
  color: '#eee',
  font: 'inherit',
  boxSizing: 'border-box',
} as const

export function App() {
  const [log, setLog] = useState<string[]>([])
  const [name, setName] = useState('')
  const record = (m: string) => setLog((prev) => [m, ...prev].slice(0, 5))

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 40, maxWidth: 420, color: '#eee', background: '#0a0a0a', minHeight: '100vh' }}>
      <h1>guide-light dev harness</h1>
      <GuideLight
        onValidSubmit={(e) => {
          e.preventDefault()
          record('valid submit')
        }}
        onInvalidSubmit={(fields) => record(`invalid: ${fields.map((f) => f.name).join(', ')}`)}
        style={{ display: 'grid', gap: 12 }}
      >
        <GuideField error={name.trim().length < 2 ? 'At least 2 characters.' : null}>
          <label htmlFor="name">Name (app error prop)</label>
          <input id="name" name="name" required style={input} value={name} onChange={(e) => setName(e.target.value)} />
        </GuideField>
        <GuideField>
          <label htmlFor="email">Email (native)</label>
          <input id="email" name="email" type="email" required style={input} />
        </GuideField>
        <GuideField>
          <label htmlFor="site">Website (optional)</label>
          <input id="site" name="site" type="url" style={input} />
        </GuideField>
        <GuideField>
          <label>
            <input type="checkbox" name="terms" required /> I agree
          </label>
        </GuideField>
        <GuideSubmit>Create</GuideSubmit>
      </GuideLight>
      <ul>
        {log.map((entry, i) => (
          <li key={i}>{entry}</li>
        ))}
      </ul>
    </div>
  )
}
