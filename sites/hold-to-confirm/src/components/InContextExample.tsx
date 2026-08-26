import { useState } from 'react'
import { HoldButton } from 'hold-to-confirm'

export function InContextExample() {
  const [runId, setRunId] = useState(0)

  return (
    <div className="row-example">
      <div className="row-left">
        <div className="row-icon" aria-hidden="true">
          📄
        </div>
        <div className="row-text">
          <b>quarterly-report.pdf</b>
          <span>2.4 MB · edited 3d ago</span>
        </div>
      </div>
      <HoldButton
        key={runId}
        className="hold-btn compact"
        color="var(--accent-lifted)"
        onConfirm={() => setTimeout(() => setRunId((n) => n + 1), 1800)}
        confirmedChildren="✓ Deleted."
      >
        Hold to delete
      </HoldButton>
    </div>
  )
}
