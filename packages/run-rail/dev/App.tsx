import { useEffect, useRef, useState } from 'react'
import { RunRail, formatElapsed, type RunStep, type RunStepStatus } from '../src'

const LABELS = ['Read the brief', 'Search the web', 'Compare pricing', 'Draft the summary', 'Check citations']
const LENGTHS = [1300, 2400, 2000, 2600, 1500]

export function App() {
  const [statuses, setStatuses] = useState<RunStepStatus[]>(LABELS.map(() => 'queued'))
  const [times, setTimes] = useState<number[]>(LABELS.map(() => 0))
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [failAt, setFailAt] = useState<number | null>(null)
  const runId = useRef(0)

  useEffect(() => () => void runId.current++, [])

  const run = async () => {
    const id = ++runId.current
    setStatuses(LABELS.map(() => 'queued'))
    setTimes(LABELS.map(() => 0))
    for (let i = 0; i < LABELS.length; i++) {
      if (runId.current !== id) return
      setStatuses((s) => s.map((v, j) => (j === i ? 'running' : v)))
      const t0 = performance.now()
      const sample = () => setTimes((t) => t.map((v, j) => (j === i ? performance.now() - t0 : v)))
      // A stale run stops ticking as soon as a newer one starts.
      const timer = setInterval(() => (runId.current === id ? sample() : clearInterval(timer)), 100)
      await new Promise((r) => setTimeout(r, LENGTHS[i]))
      clearInterval(timer)
      if (runId.current !== id) return
      sample() // the final duration, not the last 100ms tick
      if (failAt === i) {
        setStatuses((s) => s.map((v, j) => (j === i ? 'failed' : j > i ? 'skipped' : v)))
        return
      }
      setStatuses((s) => s.map((v, j) => (j === i ? 'done' : v)))
    }
  }

  const steps: RunStep[] = LABELS.map((label, i) => ({
    id: label,
    label,
    status: statuses[i],
    detail: statuses[i] === 'failed' ? 'Source timed out after 3 retries' : 'Working on it',
    time: statuses[i] === 'queued' || statuses[i] === 'skipped' ? undefined : formatElapsed(times[i]),
  }))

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
      <h1>run-rail dev harness</h1>
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <button onClick={run}>Run</button>
        <button onClick={() => setFailAt(failAt === null ? 3 : null)}>Step 4 fails: {failAt === null ? 'off' : 'on'}</button>
        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>Theme: {theme}</button>
      </div>
      <div style={{ maxWidth: 420 }}>
        <RunRail steps={steps} theme={theme} label="Research run" />
      </div>
    </div>
  )
}
