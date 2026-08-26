import { useState } from 'react'
import { HoldButton } from '../src/HoldButton'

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
        maxWidth: 480,
      }}
    >
      <h1>hold-to-confirm dev harness</h1>

      <section>
        <h2>Fill variant</h2>
        <HoldButton
          onConfirm={() => record('fill: confirmed')}
          onCancel={() => record('fill: cancelled')}
          style={{
            padding: '10px 20px',
            borderRadius: 8,
            border: '1px solid #ccc',
            background: '#fff',
            cursor: 'pointer',
          }}
        >
          Hold to delete
        </HoldButton>
      </section>

      <section>
        <h2>Ring variant (icon-only)</h2>
        <HoldButton
          variant="ring"
          duration={1200}
          aria-label="Hold to power off"
          onConfirm={() => record('ring: confirmed')}
          onCancel={() => record('ring: cancelled')}
          style={{
            width: 48,
            height: 48,
            borderRadius: '9999px',
            border: '1px solid #ccc',
            background: '#fff',
            cursor: 'pointer',
            fontSize: 20,
          }}
        >
          ⏻
        </HoldButton>
      </section>

      <section>
        <h2>Disabled</h2>
        <HoldButton
          disabled
          onConfirm={() => record('disabled: should never fire')}
          style={{ padding: '10px 20px', borderRadius: 8 }}
        >
          Hold (disabled)
        </HoldButton>
      </section>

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
