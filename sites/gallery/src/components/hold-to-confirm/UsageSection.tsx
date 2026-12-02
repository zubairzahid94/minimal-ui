import { CodeBlock } from '../../shared/CodeBlock'

const USAGE_CODE = `import { HoldButton } from 'hold-to-confirm'

<HoldButton onConfirm={remove}>
  Hold to delete
</HoldButton>`

export function UsageSection() {
  return (
    <div className="section">
      <h2 className="label">Usage</h2>
      <CodeBlock code={USAGE_CODE}>
        <span className="comment">import</span>
        {' { '}
        <span className="tag">HoldButton</span>
        {' } '}
        <span className="comment">from</span>
        {' '}
        <span className="accent">'hold-to-confirm'</span>
        {'\n\n<'}
        <span className="tag">HoldButton</span>
        {' onConfirm={remove}>\n  Hold to delete\n</'}
        <span className="tag">HoldButton</span>
        {'>'}
      </CodeBlock>
    </div>
  )
}
