import type { CSSProperties, ReactNode } from 'react'
import { useRouteAnnouncement } from '../router'
import { TopBar } from './TopBar'
import { Footer } from './Footer'

export interface PageProps {
  /** Document title for this route. */
  title: string
  /** Where the top bar's GitHub icon points. Defaults to the repo root. */
  sourceHref?: string
  /** Per-component accent pair, overriding the site defaults. */
  accent?: { base: string; lifted: string }
  children: ReactNode
}

export function Page({ title, sourceHref, accent, children }: PageProps) {
  useRouteAnnouncement(title)

  const style = accent
    ? ({ '--accent': accent.base, '--accent-lifted': accent.lifted } as CSSProperties)
    : undefined

  return (
    <div className="page" style={style}>
      <TopBar sourceHref={sourceHref} />
      <main>{children}</main>
      <Footer />
    </div>
  )
}
