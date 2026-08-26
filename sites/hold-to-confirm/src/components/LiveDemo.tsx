import { useState } from 'react'
import { HoldButton } from 'hold-to-confirm'
import { PowerIcon } from './PowerIcon'

export function LiveDemo() {
  const [fillRunId, setFillRunId] = useState(0)
  const [ringRunId, setRingRunId] = useState(0)

  return (
    <div className="demo-row">
      <HoldButton
        key={`fill-${fillRunId}`}
        className="hold-btn"
        color="var(--accent-lifted)"
        onConfirm={() => setTimeout(() => setFillRunId((n) => n + 1), 1800)}
        confirmedChildren="✓ Deleted."
      >
        Hold to delete
      </HoldButton>
      <HoldButton
        key={`ring-${ringRunId}`}
        className="ring-btn"
        variant="ring"
        color="var(--accent-lifted)"
        onConfirm={() => setTimeout(() => setRingRunId((n) => n + 1), 1800)}
        confirmedChildren="✓"
        aria-label="Hold to power off"
      >
        <PowerIcon />
      </HoldButton>
      <span className="demo-caption">try holding either one</span>
    </div>
  )
}
