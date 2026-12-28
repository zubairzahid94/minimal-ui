import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useInsertionEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
} from 'react'
import { ReachContext, type ReachContextValue, type ScrollApi } from './context'
import { injectStyles } from './styles'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

export interface ReachLightProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onKeyDown'> {
  /** Keys of the selected rows. Rows carry the same key in `data-reach-key`. */
  selected: Iterable<string | number>
  /** The second press. The lit rows fold, then this runs with their keys. */
  onConfirm: (keys: string[]) => void | Promise<unknown>
  /** What a row is, for announcements: "Delete 7 messages?" */
  noun?: string
  /** Plural of `noun`. Defaults to `noun` plus "s". */
  nounPlural?: string
  /** What the action does, for announcements and the armed label. */
  verb?: string
  /** Tunes colours for the surface underneath. */
  theme?: 'dark' | 'light'
  /** OKLCH hue of the light. Warm by default, for destructive actions. */
  hue?: number
  /** Announce armed, cancelled and done in a polite live region. */
  announce?: boolean
  /** Every arm and disarm. */
  onArmedChange?: (armed: boolean) => void
  onKeyDown?: HTMLAttributes<HTMLDivElement>['onKeyDown']
}

function sameKeys(a: Set<string>, b: Set<string>) {
  if (a.size !== b.size) return false
  for (const k of a) if (!b.has(k)) return false
  return true
}

export const ReachLight = forwardRef<HTMLDivElement, ReachLightProps>(function ReachLight(
  {
    selected,
    onConfirm,
    noun = 'item',
    nounPlural,
    verb = 'Delete',
    theme = 'dark',
    hue = 30,
    announce = true,
    onArmedChange,
    className,
    style,
    onKeyDown,
    children,
    ...rest
  },
  ref,
) {
  useInsertionEffect(() => {
    injectStyles()
  }, [])

  const id = useId()
  const reduced = usePrefersReducedMotion()
  const rootRef = useRef<HTMLDivElement | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const scrollApi = useRef<ScrollApi | null>(null)

  // A stable Set that only changes identity when the keys change.
  const keysRef = useRef<Set<string>>(new Set())
  const incoming = new Set(Array.from(selected, String))
  if (!sameKeys(incoming, keysRef.current)) keysRef.current = incoming
  const keys = keysRef.current

  const [armed, setArmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [folding, setFolding] = useState(false)
  const [message, setMessage] = useState('')
  const [catchKey, setCatchKey] = useState(0)
  const armedCb = useRef(onArmedChange)
  armedCb.current = onArmedChange
  const confirmCb = useRef(onConfirm)
  confirmCb.current = onConfirm
  const mounted = useRef(true)
  useEffect(
    () => () => {
      mounted.current = false
    },
    [],
  )

  const plural = nounPlural ?? `${noun}s`
  const counted = (n: number) => `${n} ${n === 1 ? noun : plural}`

  const say = useCallback((text: string) => {
    // Clear first so the same sentence twice is announced twice.
    setMessage('')
    requestAnimationFrame(() => mounted.current && setMessage(text))
  }, [])

  const setArmedState = useCallback((next: boolean) => {
    setArmed((prev) => {
      if (prev !== next) armedCb.current?.(next)
      return next
    })
  }, [])

  const arm = useCallback(() => {
    if (keys.size === 0) return
    setArmedState(true)
    const { above, below } = scrollApi.current?.hidden() ?? { above: 0, below: 0 }
    const are = (n: number) => `${n} ${n === 1 ? 'is' : 'are'}`
    const out =
      above && below
        ? `${are(above)} above the view and ${below} below it.`
        : above
          ? `${are(above)} above the view.`
          : below
            ? `${are(below)} below the view.`
            : ''
    say(`${verb} ${counted(keys.size)}?${out ? ` ${out}` : ''} Press again to confirm, Escape to cancel.`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys, verb, noun, plural, say, setArmedState])

  const disarm = useCallback(
    (speak = true) => {
      setArmed((prev) => {
        if (prev) {
          armedCb.current?.(false)
          if (speak) say('Cancelled.')
        }
        return false
      })
    },
    [say],
  )

  // Any change to the selection makes the preview stale.
  const firstKeys = useRef(true)
  useEffect(() => {
    if (firstKeys.current) {
      firstKeys.current = false
      return
    }
    disarm(false)
  }, [keys, disarm])

  const confirm = useCallback(async () => {
    if (keys.size === 0 || busy) return
    const list = [...keys]
    setArmedState(false)
    setBusy(true)
    setFolding(true)
    setCatchKey((n) => n + 1)
    await scrollApi.current?.fold(keys)
    const label = `${verb === 'Delete' ? 'Deleted' : `${verb}:`} ${counted(list.length)}.`
    try {
      await confirmCb.current(list)
      if (mounted.current) say(label)
    } catch {
      if (mounted.current) say(`Could not ${verb.toLowerCase()} ${counted(list.length)}.`)
    } finally {
      if (mounted.current) {
        setFolding(false)
        setBusy(false)
        // Rows the app kept (a failed or partial action) come back.
        requestAnimationFrame(() => scrollApi.current?.unfold())
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys, busy, verb, noun, plural, say, setArmedState])

  // Disarm on a pointer down outside, while armed.
  useEffect(() => {
    if (!armed) return
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) disarm()
    }
    document.addEventListener('pointerdown', onDown, true)
    return () => document.removeEventListener('pointerdown', onDown, true)
  }, [armed, disarm])

  const value = useMemo<ReachContextValue>(
    () => ({
      keys,
      count: keys.size,
      armed,
      busy,
      folding,
      reduced,
      verb,
      arm,
      disarm,
      confirm,
      buttonRef,
      scrollApi,
      descId: `${id}-desc`,
      catchKey,
    }),
    [keys, armed, busy, folding, reduced, verb, arm, disarm, confirm, id, catchKey],
  )

  const setRefs = (el: HTMLDivElement | null) => {
    rootRef.current = el
    if (typeof ref === 'function') ref(el)
    else if (ref) ref.current = el
  }

  return (
    <ReachContext.Provider value={value}>
      <div
        ref={setRefs}
        className={className ? `reachl ${className}` : 'reachl'}
        data-theme={theme}
        data-armed={armed || undefined}
        data-folding={folding || undefined}
        style={{ '--reachl-hue': hue, ...style } as CSSProperties}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.key === 'Escape' && armed) {
            e.stopPropagation()
            disarm()
          }
        }}
        onBlur={(e) => {
          const next = e.relatedTarget as Node | null
          if (armed && next && !e.currentTarget.contains(next)) disarm()
        }}
        {...rest}
      >
        {children}
        <span className="reachl-sr" id={`${id}-desc`}>
          Press again to confirm, Escape to cancel.
        </span>
        <span className="reachl-sr" role="status">
          {announce ? message : ''}
        </span>
      </div>
    </ReachContext.Provider>
  )
})
