/**
 * The field's rounded border as two halves, both starting at the bottom
 * centre and ending at the top centre: the left half runs clockwise, the
 * right half counter-clockwise, so two threads of light meet at the top
 * when the text reaches the limit.
 */
export function borderHalves(width: number, height: number, radius: number) {
  const s = 0.75 // half the stroke width, so the line sits on the border
  const x0 = s
  const y0 = s
  const x1 = width - s
  const y1 = height - s
  const r = Math.max(0, Math.min(radius - s, (height - 2 * s) / 2, (width - 2 * s) / 2))
  const cx = width / 2
  const left = `M${cx} ${y1} L${x0 + r} ${y1} A${r} ${r} 0 0 1 ${x0} ${y1 - r} L${x0} ${y0 + r} A${r} ${r} 0 0 1 ${x0 + r} ${y0} L${cx} ${y0}`
  const right = `M${cx} ${y1} L${x1 - r} ${y1} A${r} ${r} 0 0 0 ${x1} ${y1 - r} L${x1} ${y0 + r} A${r} ${r} 0 0 0 ${x1 - r} ${y0} L${cx} ${y0}`
  return { left, right }
}
