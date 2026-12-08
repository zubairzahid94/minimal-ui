import { useEffect, useState } from 'react'

/**
 * Real elapsed time for a step's `time` column, formatted like "2.4s" or
 * "1m 05s".
 *
 * `startedAt` and `endedAt` are timestamps in milliseconds from the same
 * clock as `clock`, which defaults to `Date.now`. If you record
 * `performance.now()` instead, pass `performance.now` (a stable function) as
 * the third argument.
 *
 * A finished step returns its duration straight away. A running step ticks
 * ten times a second, and returns undefined until the component has mounted,
 * so a server render and the first client render always agree.
 */
export function useRunTimer(startedAt: number | null | undefined, endedAt?: number | null, clock: () => number = Date.now) {
  const [now, setNow] = useState<number | null>(null)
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
  if (endedAt != null) return formatElapsed(Math.max(0, endedAt - startedAt))
  if (now == null) return undefined
  return formatElapsed(Math.max(0, now - startedAt))
}

export function formatElapsed(ms: number) {
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`
  const m = Math.floor(ms / 60_000)
  const s = Math.floor((ms % 60_000) / 1000)
  return `${m}m ${String(s).padStart(2, '0')}s`
}
