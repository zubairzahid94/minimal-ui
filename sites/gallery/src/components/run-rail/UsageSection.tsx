import { CodeBlock } from '../../shared/CodeBlock'

const USAGE_CODE = `import { RunRail } from '@zubairzahid94/run-rail'

<RunRail
  steps={[
    { id: 'read', label: 'Read the brief', status: 'done', time: '1.3s' },
    { id: 'search', label: 'Search the web', status: 'running', detail: '7 of 12 sources' },
    { id: 'draft', label: 'Draft the summary', status: 'queued' },
  ]}
/>`

export function UsageSection() {
  return (
    <div className="section">
      <h2 className="label">Usage</h2>
      <CodeBlock code={USAGE_CODE}>
        <span className="comment">import</span>
        {' { '}
        <span className="tag">RunRail</span>
        {' } '}
        <span className="comment">from</span> <span className="accent">'run-rail'</span>
        {'\n\n<'}
        <span className="tag">RunRail</span>
        {'\n  steps={[\n'}
        {"    { id: 'read', label: 'Read the brief', status: "}
        <span className="accent">'done'</span>
        {", time: '1.3s' },\n"}
        {"    { id: 'search', label: 'Search the web', status: "}
        <span className="accent">'running'</span>
        {", detail: '7 of 12 sources' },\n"}
        {"    { id: 'draft', label: 'Draft the summary', status: "}
        <span className="accent">'queued'</span>
        {' },\n  ]}\n/>'}
      </CodeBlock>
    </div>
  )
}
