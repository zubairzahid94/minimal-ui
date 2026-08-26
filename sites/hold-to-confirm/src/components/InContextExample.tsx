import { useState } from 'react'
import { HoldButton } from 'hold-to-confirm'

export function InContextExample() {
  const [runId, setRunId] = useState(0)
  const [deleted, setDeleted] = useState(false)

  const handleConfirm = () => {
    setDeleted(true)
    setTimeout(() => {
      setDeleted(false)
      setRunId((n) => n + 1)
    }, 1800)
  }

  return (
    <div className={deleted ? 'row-example deleted' : 'row-example'}>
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
        onConfirm={handleConfirm}
        confirmedChildren="✓ Deleted."
      >
        Hold to delete
      </HoldButton>
    </div>
  )
}
