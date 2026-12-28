import { CodeBlock } from '../../shared/CodeBlock'

const USAGE_CODE = `import { FilterLight } from 'filter-light'

<FilterLight
  items={issues}
  getKey={(issue) => issue.id}
  filters={[
    { id: 'resolved', label: 'Hide resolved', match: (issue) => issue.resolved },
    { id: 'bots', label: 'Hide bots', match: (issue) => issue.bot },
  ]}
  renderItem={(issue) => <IssueRow issue={issue} />}
/>`

export function UsageSection() {
  return (
    <div className="section">
      <h2 className="label">Usage</h2>
      <CodeBlock code={USAGE_CODE}>
        <span className="comment">import</span>
        {' { '}
        <span className="tag">FilterLight</span>
        {' } '}
        <span className="comment">from</span> <span className="accent">'filter-light'</span>
        {'\n\n<'}
        <span className="tag">FilterLight</span>
        {'\n  items={issues}\n  getKey={(issue) => issue.id}\n  filters={[\n    { id: '}
        <span className="accent">'resolved'</span>
        {', label: '}
        <span className="accent">'Hide resolved'</span>
        {', match: (issue) => issue.resolved },\n    { id: '}
        <span className="accent">'bots'</span>
        {', label: '}
        <span className="accent">'Hide bots'</span>
        {', match: (issue) => issue.bot },\n  ]}\n  renderItem={(issue) => <'}
        <span className="tag">IssueRow</span>
        {' issue={issue} />}\n/>'}
      </CodeBlock>
      <p className="flp-note">
        Each chip hides the items its <code>match</code> returns true for. A row two chips match is held by the one
        switched on first. Pass <code>active</code> and <code>onActiveChange</code> to keep the filters in your own
        state or the URL.
      </p>
    </div>
  )
}
