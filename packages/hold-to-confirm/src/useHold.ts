import { useCallback, useEffect, useRef, useState } from 'react'
import type * as React from 'react'

export interface UseHoldOptions {
  duration: number
  confirmThreshold: number
  disabled?: boolean
  onConfirm: () => void
  onCancel?: () => void
  onProgress?: (progress: number) => void
}

export interface UseHoldHandlers {
  onPointerDown: (event: React.PointerEvent) => void
  onPointerUp: (event: React.PointerEvent) => void
  onPointerLeave: (event: React.PointerEvent) => void
  onPointerCancel: (event: React.PointerEvent) => void
  onKeyDown: (event: React.KeyboardEvent) => void
  onKeyUp: (event: React.KeyboardEvent) => void
  onContextMenu: (event: React.MouseEvent) => void
  onBlur: (event: React.FocusEvent) => void
}

export interface UseHoldResult {
  holding: boolean
  confirmed: boolean
  handlers: UseHoldHandlers
}

const HOLD_KEYS = new Set([' ', 'Spacebar', 'Enter'])

export function useHold(options: UseHoldOptions): UseHoldResult {
  const [holding, setHolding] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const rafRef = useRef<number | null>(null)
  const startedAtRef = useRef(0)

  // Read latest option values inside callbacks without re-creating the
  // callbacks (and re-attaching handlers) on every prop change.
  const optionsRef = useRef(options)
  optionsRef.current = options

  const clearTimers = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const tick = useCallback(() => {
    const elapsed = performance.now() - startedAtRef.current
    const progress = Math.min(1, elapsed / optionsRef.current.duration)
    optionsRef.current.onProgress?.(progress)
    if (progress < 1) {
      rafRef.current = requestAnimationFrame(tick)
    }
  }, [])

  const complete = useCallback(() => {
    clearTimers()
    setHolding(false)
    setConfirmed(true)
    optionsRef.current.onProgress?.(1)
    optionsRef.current.onConfirm()
  }, [clearTimers])

  const start = useCallback(() => {
    if (optionsRef.current.disabled || confirmed || holding) return
    startedAtRef.current = performance.now()
    setHolding(true)
    if (optionsRef.current.onProgress) {
      optionsRef.current.onProgress(0)
      rafRef.current = requestAnimationFrame(tick)
    }
    const fireAt = optionsRef.current.duration * optionsRef.current.confirmThreshold
    timeoutRef.current = setTimeout(complete, fireAt)
  }, [confirmed, holding, tick, complete])

  const cancel = useCallback(() => {
    if (!holding) return
    clearTimers()
    setHolding(false)
    optionsRef.current.onProgress?.(0)
    optionsRef.current.onCancel?.()
  }, [holding, clearTimers])

  // Stop any in-flight timer/rAF if the component unmounts mid-hold.
  useEffect(() => () => clearTimers(), [clearTimers])

  // Cancel any in-flight hold if the button becomes disabled mid-hold.
  useEffect(() => {
    if (options.disabled) cancel()
  }, [options.disabled, cancel])

  const onPointerDown = useCallback(
    (event: React.PointerEvent) => {
      // Ignore right/middle mouse clicks — a destructive action shouldn't be
      // holdable with a non-primary button. Touch/pen report button 0.
      if (event.button !== 0 && event.pointerType === 'mouse') return
      start()
    },
    [start],
  )
  const onPointerUp = useCallback(() => cancel(), [cancel])
  const onPointerLeave = useCallback(() => cancel(), [cancel])
  const onPointerCancel = useCallback(() => cancel(), [cancel])

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (!HOLD_KEYS.has(event.key) || event.repeat) return
      event.preventDefault()
      start()
    },
    [start],
  )
  const onKeyUp = useCallback(
    (event: React.KeyboardEvent) => {
      if (!HOLD_KEYS.has(event.key)) return
      cancel()
    },
    [cancel],
  )

  // A long touch-hold would otherwise open the OS text-selection/context
  // menu and eat the gesture before it reaches onPointerUp.
  const onContextMenu = useCallback((event: React.MouseEvent) => {
    event.preventDefault()
  }, [])

  // Focus leaving the button (Alt-Tab, a toast/modal stealing focus,
  // clicking elsewhere) must cancel a keyboard hold — otherwise the
  // in-flight timeout fires onConfirm with nobody holding anything.
  const onBlur = useCallback(() => cancel(), [cancel])

  return {
    holding,
    confirmed,
    handlers: {
      onPointerDown,
      onPointerUp,
      onPointerLeave,
      onPointerCancel,
      onKeyDown,
      onKeyUp,
      onContextMenu,
      onBlur,
    },
  }
}
