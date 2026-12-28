import { useRef, useState } from 'react'

/** Click toggles, shift-click selects the range from the last click. */
export function useSelection<T extends { id: number }>(rows: T[], initial: number[] = []) {
  const [selected, setSelected] = useState<Set<number>>(() => new Set(initial))
  const anchor = useRef<number | null>(null)

  const toggle = (id: number, range: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (range && anchor.current !== null) {
        const a = rows.findIndex((r) => r.id === anchor.current)
        const b = rows.findIndex((r) => r.id === id)
        if (a >= 0 && b >= 0) {
          const [lo, hi] = a < b ? [a, b] : [b, a]
          for (let i = lo; i <= hi; i++) next.add(rows[i].id)
          return next
        }
      }
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    anchor.current = id
  }

  return { selected, setSelected, toggle }
}
