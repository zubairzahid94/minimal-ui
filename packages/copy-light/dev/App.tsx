import { useState } from 'react'
import { CopyLight, maskValue } from '../src'

const KEY = 'acme_live_T9eKx2vRb7LmN4pQs8WcY3jFd6GhA0uZt3f'

export function App() {
  const [log, setLog] = useState<string[]>([])
  const record = (message: string) => setLog((prev) => [message, ...prev].slice(0, 5))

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
      <h1>copy-light dev harness</h1>

      <section>
        <h2>Masked key</h2>
        <CopyLight label="Secret key" value={KEY} display={maskValue(KEY, { start: 10 })} onCopy={() => record('key copied')} />
      </section>

      <section>
        <h2>Truncated link</h2>
        <CopyLight label="Invite link" value="https://acme.app/join/7f3K-q9Lm-2xVb?ref=team&role=editor" onCopy={() => record('link copied')} />
      </section>

      <section>
        <h2>Block</h2>
        <CopyLight label="Install" lineNumbers value={'npm install copy-light\nimport { CopyLight } from "copy-light"'} onCopyError={() => record('failed')} />
      </section>

      <section style={{ background: '#fff', padding: 16, borderRadius: 12 }}>
        <CopyLight theme="light" label="Code" value="482 913" />
      </section>

      <ul>
        {log.map((entry, index) => (
          <li key={index}>{entry}</li>
        ))}
      </ul>
    </div>
  )
}
