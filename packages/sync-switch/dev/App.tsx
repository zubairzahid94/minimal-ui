import { useState } from 'react'
import { SyncSwitch, type SyncStatus } from '../src'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [fail, setFail] = useState(false)
  const [slow, setSlow] = useState(false)
  const [saved, setSaved] = useState(false)
  const [status, setStatus] = useState<SyncStatus | null>(null)

  const save = async (next: boolean) => {
    await wait(slow ? 2400 : 900)
    if (fail) throw new Error('Network error')
    setSaved(next)
  }

  return (
    <div
      style={{
        fontFamily: 'system-ui, sans-serif',
        padding: 40,
        minHeight: '100vh',
        boxSizing: 'border-box',
        background: theme === 'dark' ? '#0a0a0a' : '#f6f6f6',
        color: theme === 'dark' ? '#fff' : '#111',
      }}
    >
      <h1>sync-switch dev harness</h1>
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <button onClick={() => setFail(!fail)}>Fail: {fail ? 'on' : 'off'}</button>
        <button onClick={() => setSlow(!slow)}>Slow: {slow ? 'on' : 'off'}</button>
        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>Theme: {theme}</button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <SyncSwitch label="Login alerts" checked={saved} onCheckedChange={save} onStatusChange={setStatus} theme={theme} />
        <SyncSwitch label="Small" size="sm" theme={theme} onCheckedChange={() => wait(700)} />
        <code>
          saved: {String(saved)} · phase: {status?.phase ?? 'idle'}
          {status?.duration ? ` · ${Math.round(status.duration)}ms` : ''}
        </code>
        {status?.retry && <button onClick={status.retry}>Retry</button>}
      </div>
    </div>
  )
}
