export interface MaskOptions {
  /** Characters kept at the start. */
  start?: number
  /** Characters kept at the end. */
  end?: number
  /** Dots in the middle. Fixed, so the shown length leaks nothing. */
  dots?: number
}

/** Keep the ends of a secret and put a fixed run of dots in the middle. */
export function maskValue(value: string, { start = 4, end = 4, dots = 12 }: MaskOptions = {}): string {
  const chars = Array.from(value)
  if (chars.length <= start + end) return '•'.repeat(dots)
  return chars.slice(0, start).join('') + '•'.repeat(dots) + (end > 0 ? chars.slice(-end).join('') : '')
}
