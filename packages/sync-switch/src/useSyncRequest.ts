import { useCallback, useEffect, useRef, useState } from 'react'

export type SyncPhase = 'idle' | 'pending' | 'saved' | 'failed'

export interface SyncStatus {
  /** Where the latest change is. */
  phase: SyncPhase
  /** The value the switch shows. */
  value: boolean
  /** `performance.now()` when the latest save started. */
  startedAt?: number
  /** How long the latest save took, in ms, once it settled. */
  duration?: number
  /** What the rejected promise or the throw gave, on `failed`. */
  error?: unknown
  /** On `failed`: send the same change again. */
  retry?: () => void
}

interface Options {
  checked: boolean | undefined
  defaultChecked: boolean
  onCheckedChange?: (next: boolean) => void | Promise<unknown>
  onStatusChange?: (status: SyncStatus) => void
}

// How long "saved" is reported before the switch goes back to idle.
const SAVED_MS = 2000

/**
 * The optimistic save machine. `saved` is the value the server last
 * confirmed (or the `checked` prop, whenever it changes); `shown` is what
 * the switch displays: the intended value while a save is out, the saved
 * value otherwise. The latest toggle drives the display; an older request
 * that resolves still updates `saved`, so a rollback lands on the value the
 * server confirmed last.
 */
export function useSyncRequest({ checked, defaultChecked, onCheckedChange, onStatusChange }: Options) {
  const [saved, setSaved] = useState(checked ?? defaultChecked)
  const [intended, setIntended] = useState(saved)
  const [phase, setPhase] = useState<SyncPhase>('idle')
  const [startedAt, setStartedAt] = useState<number | undefined>(undefined)
  const savedRef = useRef(saved)
  const latest = useRef(0)
  const lastResolved = useRef(0)
  const mounted = useRef(true)
  const idleTimer = useRef<ReturnType<typeof setTimeout>>()
  const onChangeRef = useRef(onCheckedChange)
  onChangeRef.current = onCheckedChange
  const onStatusRef = useRef(onStatusChange)
  onStatusRef.current = onStatusChange

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      clearTimeout(idleTimer.current)
    }
  }, [])

  // The app's value wins whenever it changes, unless a save is out (the
  // app usually echoes the optimistic value back, which is the same thing).
  useEffect(() => {
    if (checked === undefined) return
    savedRef.current = checked
    setSaved(checked)
    if (phase !== 'pending') setIntended(checked)
    // Only a change in the prop should sync; phase is read, not watched.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checked])

  const toggle = useCallback((next: boolean) => {
    const id = ++latest.current
    const t0 = performance.now()
    clearTimeout(idleTimer.current)
    setIntended(next)
    setPhase('pending')
    setStartedAt(t0)
    onStatusRef.current?.({ phase: 'pending', value: next, startedAt: t0 })

    let result: unknown
    try {
      result = onChangeRef.current?.(next)
    } catch (error) {
      result = Promise.reject(error)
    }

    Promise.resolve(result).then(
      () => {
        if (!mounted.current) return
        if (id > lastResolved.current) {
          lastResolved.current = id
          savedRef.current = next
          setSaved(next)
        }
        if (id !== latest.current) return
        const duration = performance.now() - t0
        setPhase('saved')
        onStatusRef.current?.({ phase: 'saved', value: next, startedAt: t0, duration })
        idleTimer.current = setTimeout(() => {
          if (!mounted.current || id !== latest.current) return
          setPhase('idle')
          onStatusRef.current?.({ phase: 'idle', value: next })
        }, SAVED_MS)
      },
      (error: unknown) => {
        if (!mounted.current || id !== latest.current) return
        const back = savedRef.current
        const duration = performance.now() - t0
        setIntended(back)
        setPhase('failed')
        onStatusRef.current?.({
          phase: 'failed',
          value: back,
          startedAt: t0,
          duration,
          error,
          retry: () => toggleRef.current(next),
        })
      },
    )
  }, [])
  const toggleRef = useRef(toggle)
  toggleRef.current = toggle

  const shown = phase === 'pending' ? intended : phase === 'failed' ? saved : intended
  return { shown, saved, phase, startedAt, toggle }
}
