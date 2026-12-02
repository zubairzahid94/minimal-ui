import { useEffect, useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react'

// A tiny history-API router. The gallery has a handful of flat routes, so a
// router dependency would cost more than these few lines.

const NAV_EVENT = 'gallery:navigate'

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  window.addEventListener(NAV_EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(NAV_EVENT, onChange)
  }
}

function normalize(pathname: string) {
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
}

export function usePathname() {
  return useSyncExternalStore(subscribe, () => normalize(window.location.pathname))
}

export function navigate(to: string) {
  window.history.pushState(null, '', to)
  window.dispatchEvent(new Event(NAV_EVENT))
}

export function Link({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    // Leave modified clicks (new tab, new window, download) to the browser.
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(href)
  }
  return <a href={href} onClick={handleClick} {...rest} />
}

let firstView = true

/**
 * Client-side route changes reset nothing on their own: set the title,
 * return to the top, and move focus to the new view's heading so screen
 * reader and keyboard users land on the new content. The very first view is
 * a normal page load, so focus stays where the browser put it.
 */
export function useRouteAnnouncement(title: string) {
  const pathname = usePathname()

  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (firstView) {
      firstView = false
      return
    }
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [pathname])
}
