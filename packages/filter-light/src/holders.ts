export type FilterKey = string | number

export interface FilterLightFilter<T> {
  /** Stable id, used in `active`. */
  id: string
  /** Chip text, e.g. "Hide resolved". */
  label: string
  /** True for every item this chip hides. */
  match: (item: T) => boolean
}

/**
 * Which chip holds each hidden item: the first chip in `active` (activation
 * order) whose `match` is true.
 */
export function holders<T>(
  items: readonly T[],
  getKey: (item: T) => FilterKey,
  filters: readonly FilterLightFilter<T>[],
  active: readonly string[],
): Map<FilterKey, string> {
  const map = new Map<FilterKey, string>()
  const on = active.map((id) => filters.find((f) => f.id === id)).filter((f): f is FilterLightFilter<T> => !!f)
  if (on.length === 0) return map
  for (const item of items) {
    const f = on.find((x) => x.match(item))
    if (f) map.set(getKey(item), f.id)
  }
  return map
}
