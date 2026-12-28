import { useState } from 'react'
import { FilterLight } from 'filter-light'
import { ISSUES, ISSUE_FILTERS, IssueRow } from './issues'

export function LiveDemo() {
  const [active, setActive] = useState<string[]>([])
  const shown = ISSUES.length - ISSUES.filter((i) => ISSUE_FILTERS.some((f) => active.includes(f.id) && f.match(i))).length
  return (
    <div className="flp-demo">
      <div className="flp-card">
        <header className="flp-head">
          <div>
            <p className="flp-eyebrow">Issues · minimal-ui</p>
            <h2 className="flp-title">Open work</h2>
          </div>
          <span className="flp-readout" aria-hidden="true">
            {shown}/{ISSUES.length} shown
          </span>
        </header>
        <FilterLight
          className="flp-filter"
          items={ISSUES}
          getKey={(i) => i.id}
          filters={ISSUE_FILTERS}
          active={active}
          onActiveChange={setActive}
          label="Hide issues"
          listLabel="Issues"
          empty="Everything is hidden."
          renderItem={(i) => <IssueRow issue={i} />}
        />
      </div>
      <p className="flp-hint">Tap a chip. The rows it hides go into it, and come back out.</p>
    </div>
  )
}
