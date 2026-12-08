import { RunRail, formatElapsed } from '@zubairzahid94/run-rail'
import { DEPLOY_STEPS } from './steps'
import { useDemoRun } from './useDemoRun'

// A deploy pipeline on a light card, the other surface the rail ships for.
export function InContextExample() {
  const run = useDemoRun(DEPLOY_STEPS, null)
  const finished = run.doneCount === DEPLOY_STEPS.length

  return (
    <div className="rrp-light">
      <div className="rrp-light-head">
        <div>
          <b>Production deploy</b>
          <span>main · fix checkout rounding</span>
        </div>
        <button type="button" className="rrp-light-btn" onClick={run.run} disabled={run.running}>
          {run.running ? 'Deploying' : finished ? 'Redeploy' : 'Deploy'}
        </button>
      </div>
      <RunRail steps={run.steps} theme="light" hues={[255, 150]} label="Deploy steps" />
      <p className="rrp-light-foot" aria-live="off">
        {finished ? `Live in ${formatElapsed(run.total)}` : run.running ? 'Deploying…' : 'Waiting to deploy'}
      </p>
    </div>
  )
}
