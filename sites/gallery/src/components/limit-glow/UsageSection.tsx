import { CodeBlock } from '../../shared/CodeBlock'

const USAGE_CODE = `import { LimitGlow } from 'limit-glow'

<LimitGlow
  max={280}
  value={text}
  onChange={(e) => setText(e.target.value)}
  aria-label="New post"
/>`

export function UsageSection() {
  return (
    <div className="section">
      <h2 className="label">Usage</h2>
      <CodeBlock code={USAGE_CODE}>
        <span className="comment">import</span>
        {' { '}
        <span className="tag">LimitGlow</span>
        {' } '}
        <span className="comment">from</span> <span className="accent">'limit-glow'</span>
        {'\n\n<'}
        <span className="tag">LimitGlow</span>
        {'\n  max={280}\n  value={text}\n  onChange={(e) => setText(e.target.value)}\n  aria-label='}
        <span className="accent">"New post"</span>
        {'\n/>'}
      </CodeBlock>
    </div>
  )
}
