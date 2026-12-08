import { useState } from 'react'
import { RunRail, formatElapsed } from '@zubairzahid94/run-rail'
import { AGENT_STEPS } from './steps'
import { useDemoRun } from './useDemoRun'

export function LiveDemo() {
  const [fail, setFail] = useState(false)
  const run = useDemoRun(AGENT_STEPS, fail ? 3 : null)

  const chip = run.failed
    ? `Failed at step ${run.active + 1}`
    : run.running
      ? `Step ${run.active + 1} of ${AGENT_STEPS.length} · ${formatElapsed(run.total)}`
      : run.doneCount === AGENT_STEPS.length
        ? `Done in ${formatElapsed(run.total)}`
        : 'Ready'

  return (
    <div className="rrp-demo">
      <div className="rrp-card">
        <header className="rrp-head">
          <div>
            <p className="rrp-eyebrow">Agent run</p>
            <h2 className="rrp-title">Competitor pricing brief</h2>
          </div>
          <span className="rrp-chip" data-state={run.failed ? 'failed' : run.running ? 'running' : undefined}>
            {chip}
          </span>
        </header>
        <div className="rrp-well">
          <RunRail steps={run.steps} label="Agent run steps" />
        </div>
      </div>

      <div className="rrp-controls">
        <button type="button" className="rrp-btn rrp-btn-primary" onClick={run.run}>
          {run.running ? 'Restart' : run.doneCount || run.failed ? 'Run again' : 'Run'}
        </button>
        <button type="button" className="rrp-btn" onClick={run.reset}>
          Reset
        </button>
        <label className="rrp-check">
          <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} />
          Step 4 fails
        </label>
      </div>
    </div>
  )
}
