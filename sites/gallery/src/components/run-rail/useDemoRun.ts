import { useEffect, useRef, useState } from 'react'
import { formatElapsed, type RunStep, type RunStepStatus } from '@zubairzahid94/run-rail'

export interface DemoStep {
  id: string
  label: string
  /** How long the fake job takes, in ms. */
  ms: number
  /** Progress text for the detail line, from 0 to 1. */
  detail: (t: number) => string
  error?: string
}

/**
 * The page's stand-in for a real job runner: it moves each step through
 * queued, running and done on a timer and measures real elapsed time. The
 * package itself never does this; it only renders what it is given.
 */
export function useDemoRun(defs: DemoStep[], failAt: number | null) {
  const [status, setStatus] = useState<RunStepStatus[]>(() => defs.map(() => 'queued'))
  const [elapsed, setElapsed] = useState<number[]>(() => defs.map(() => 0))
  const runId = useRef(0)
  const failRef = useRef(failAt)
  failRef.current = failAt

  useEffect(() => () => void runId.current++, [])

  const reset = () => {
    runId.current++
    setStatus(defs.map(() => 'queued'))
    setElapsed(defs.map(() => 0))
  }

  const run = async () => {
    const id = ++runId.current
    setStatus(defs.map(() => 'queued'))
    setElapsed(defs.map(() => 0))
    for (let i = 0; i < defs.length; i++) {
      if (runId.current !== id) return
      setStatus((s) => s.map((v, j) => (j === i ? 'running' : v)))
      const failing = failRef.current === i
      const length = failing ? defs[i].ms * 0.6 : defs[i].ms
      const t0 = performance.now()
      await new Promise<void>((resolve) => {
        const tick = () => {
          if (runId.current !== id) return resolve()
          const t = Math.min(performance.now() - t0, length)
          setElapsed((e) => e.map((v, j) => (j === i ? t : v)))
          if (t >= length) resolve()
          else window.setTimeout(tick, 50)
        }
        tick()
      })
      if (runId.current !== id) return
      if (failing) {
        setStatus((s) => s.map((v, j) => (j === i ? 'failed' : j > i ? 'skipped' : v)))
        return
      }
      setStatus((s) => s.map((v, j) => (j === i ? 'done' : v)))
    }
  }

  const steps: RunStep[] = defs.map((d, i) => ({
    id: d.id,
    label: d.label,
    status: status[i],
    detail: status[i] === 'failed' ? (d.error ?? 'Failed') : d.detail(elapsed[i] / d.ms),
    time: status[i] === 'queued' || status[i] === 'skipped' ? undefined : formatElapsed(elapsed[i]),
  }))

  const running = status.includes('running')
  const failed = status.includes('failed')
  const doneCount = status.filter((s) => s === 'done').length
  const total = elapsed.reduce((a, b) => a + b, 0)
  const active = status.findIndex((s) => s === 'running' || s === 'failed')

  return { steps, run, reset, running, failed, doneCount, total, active }
}
