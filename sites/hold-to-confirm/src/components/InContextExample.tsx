import { useState } from 'react'
import { HoldButton } from 'hold-to-confirm'

export function InContextExample() {
  const [deleted, setDeleted] = useState(false)

  if (deleted) {
    return <p className="row-deleted">quarterly-report.pdf deleted.</p>
  }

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
      <HoldButton className="hold-btn compact" color="var(--accent)" onConfirm={() => setDeleted(true)}>
        Hold to delete
      </HoldButton>
    </div>
  )
}
