import { Suspense, lazy, useMemo } from 'react'
import { Page } from '../shared/Page'
import { Link } from '../router'
import { PROPOSALS, PROPOSAL_WEEKS, type Proposal } from './registry'

export function ProposalWeeksPage() {
  return (
    <Page title="Proposals · minimal-ui">
      <div className="hero">
        <h1 tabIndex={-1}>Proposals</h1>
        <p>Throwaway prototypes for the next component. One gets picked and built; the rest are logged.</p>
      </div>
      {PROPOSAL_WEEKS.length === 0 ? (
        <p className="empty">No open proposals.</p>
      ) : (
        <ul className="card-list">
          {PROPOSAL_WEEKS.map((week) => (
            <li key={week}>
              <Link className="card-link" href={`/proposals/${week}`}>
                <b>{week}</b>
                <span>{PROPOSALS.filter((p) => p.week === week).length} prototypes</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Page>
  )
}

export function ProposalWeekPage({ week }: { week: string }) {
  const items = PROPOSALS.filter((p) => p.week === week)
  return (
    <Page title={`Proposals ${week} · minimal-ui`}>
      <div className="hero">
        <h1 tabIndex={-1}>Proposals {week}</h1>
        <p>Open each one and play with it, then reply with a number.</p>
      </div>
      <ol className="pitch-list">
        {items.map((p) => (
          <li key={p.slug}>
            <div className="pitch-head">
              <span className="pitch-num">{p.order}</span>
              <Link href={`/proposals/${week}/${p.slug}`}>{p.name}</Link>
            </div>
            <p>{p.pitch}</p>
          </li>
        ))}
      </ol>
    </Page>
  )
}

export function ProposalPrototypePage({ proposal }: { proposal: Proposal }) {
  const Prototype = useMemo(() => lazy(proposal.load), [proposal])
  return (
    <Page title={`${proposal.name} (proposal) · minimal-ui`}>
      <div className="hero">
        <Link className="back-link" href={`/proposals/${proposal.week}`}>
          {proposal.week} / {proposal.order}
        </Link>
        <h1 tabIndex={-1}>{proposal.name}</h1>
        <p>{proposal.pitch}</p>
      </div>
      <div className="proposal-stage">
        <Suspense fallback={<div className="loading" />}>
          <Prototype />
        </Suspense>
      </div>
    </Page>
  )
}
