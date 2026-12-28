import { createContext, useContext, type RefObject } from 'react'

export interface ScrollApi {
  /** Fold the rows for these keys; resolves when the fold has played. */
  fold: (keys: Set<string>) => Promise<void>
  /** Unfold any folded row still mounted (a confirm that failed). */
  unfold: () => void
  /** Selected rows above and below the view. */
  hidden: () => { above: number; below: number }
}

export interface ReachContextValue {
  keys: Set<string>
  count: number
  armed: boolean
  busy: boolean
  folding: boolean
  reduced: boolean
  verb: string
  arm: () => void
  disarm: (announce?: boolean) => void
  confirm: () => void
  buttonRef: RefObject<HTMLButtonElement>
  scrollApi: RefObject<ScrollApi | null> & { current: ScrollApi | null }
  descId: string
  /** Bumped when a confirm lands, so the button catches the light once. */
  catchKey: number
}

export const ReachContext = createContext<ReachContextValue | null>(null)

export function useReach(part: string): ReachContextValue {
  const ctx = useContext(ReachContext)
  if (!ctx) throw new Error(`<${part}> must be rendered inside <ReachLight>.`)
  return ctx
}
