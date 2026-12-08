import { useEffect, useState } from 'react'

/**
 * Real elapsed time for a step's `time` column, formatted like "2.4s" or
 * "1m 05s". Pass the step's start timestamp (ms, e.g. Date.now() or
 * performance.now() when it started) and, once it ends, its end timestamp.
 * It ticks ten times a second only while the step is running, and returns
 * undefined before the step starts.
 */
export function useRunTimer(startedAt: number | null | undefined, endedAt?: number | null, clock: () => number = Date.now) {
  const [now, setNow] = useState(() => clock())
  const running = startedAt != null && endedAt == null

  useEffect(() => {
    if (!running) return
    setNow(clock())
    const id = setInterval(() => setNow(clock()), 100)
    return () => clearInterval(id)
    // clock is expected to be a stable function such as Date.now.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, startedAt])

  if (startedAt == null) return undefined
  return formatElapsed(Math.max(0, (endedAt ?? now) - startedAt))
}

export function formatElapsed(ms: number) {
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`
  const m = Math.floor(ms / 60_000)
  const s = Math.floor((ms % 60_000) / 1000)
  return `${m}m ${String(s).padStart(2, '0')}s`
}
