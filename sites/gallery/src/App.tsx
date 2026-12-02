import { Suspense, lazy, useMemo, type ComponentType } from 'react'
import { usePathname } from './router'
import { COMPONENTS } from './components/registry'
import { PROPOSALS } from './proposals/registry'
import { ProposalPrototypePage, ProposalWeekPage, ProposalWeeksPage } from './proposals/ProposalPages'
import { IndexPage } from './pages/IndexPage'
import { NotFoundPage } from './pages/NotFoundPage'

function LazyRoute({ load }: { load: () => Promise<{ default: ComponentType }> }) {
  const Route = useMemo(() => lazy(load), [load])
  return (
    <Suspense fallback={<div className="page" />}>
      <Route />
    </Suspense>
  )
}

export function App() {
  const pathname = usePathname()
  const [first, second, third] = pathname.split('/').filter(Boolean)

  if (!first) return <IndexPage />

  if (first === 'proposals') {
    if (!second) return <ProposalWeeksPage />
    const week = PROPOSALS.filter((p) => p.week === second)
    if (week.length === 0) return <NotFoundPage />
    if (!third) return <ProposalWeekPage week={second} />
    const proposal = week.find((p) => p.slug === third)
    return proposal ? <ProposalPrototypePage key={pathname} proposal={proposal} /> : <NotFoundPage />
  }

  const entry = !second ? COMPONENTS.find((c) => c.slug === first) : undefined
  return entry ? <LazyRoute key={entry.slug} load={entry.load} /> : <NotFoundPage />
}
