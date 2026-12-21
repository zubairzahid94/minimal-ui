/**
 * Write text to the clipboard. The async Clipboard API first, in a secure
 * context; then a hidden textarea and execCommand('copy'), which still works
 * in older browsers and some embedded webviews. Resolves to `{ ok: true }` on success.
 */
export async function writeClipboard(text: string): Promise<{ ok: true } | { ok: false; error: unknown }> {
  let error: unknown = new Error('Clipboard unavailable')
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return { ok: true }
    }
  } catch (e) {
    error = e
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.setAttribute('aria-hidden', 'true')
    ta.style.position = 'fixed'
    ta.style.top = '0'
    ta.style.left = '0'
    ta.style.opacity = '0'
    ta.style.pointerEvents = 'none'
    const active = document.activeElement as HTMLElement | null
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    active?.focus({ preventScroll: true })
    if (ok) return { ok: true }
  } catch (e) {
    error = e
  }
  return { ok: false, error }
}

/** Select every character inside an element, for a manual copy. */
export function selectContents(el: Element) {
  const range = document.createRange()
  range.selectNodeContents(el)
  const sel = window.getSelection()
  sel?.removeAllRanges()
  sel?.addRange(range)
}

export function isApplePlatform(): boolean {
  if (typeof navigator === 'undefined') return false
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  const platform = nav.userAgentData?.platform ?? navigator.platform ?? ''
  return /mac|iphone|ipad|ipod/i.test(platform)
}
