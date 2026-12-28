import { CodeBlock } from '../../shared/CodeBlock'

const USAGE_CODE = `import { ReachLight, ReachScroll, ReachButton } from 'reach-light'

<ReachLight selected={ids} onConfirm={remove} noun="message">
  <ReachScroll style={{ height: 360 }}>
    {rows.map((r) => <Row key={r.id} data-reach-key={r.id} />)}
  </ReachScroll>
  <ReachButton>Delete</ReachButton>
</ReachLight>`

export function UsageSection() {
  return (
    <div className="section">
      <h2 className="label">Usage</h2>
      <CodeBlock code={USAGE_CODE}>
        <span className="comment">import</span>
        {' { '}
        <span className="tag">ReachLight</span>, <span className="tag">ReachScroll</span>, <span className="tag">ReachButton</span>
        {' } '}
        <span className="comment">from</span> <span className="accent">'reach-light'</span>
        {'\n\n<'}
        <span className="tag">ReachLight</span>
        {' selected={ids} onConfirm={remove} noun='}
        <span className="accent">"message"</span>
        {'>\n  <'}
        <span className="tag">ReachScroll</span>
        {' style={{ height: 360 }}>\n    {rows.map((r) => <'}
        <span className="tag">Row</span>
        {' key={r.id} data-reach-key={r.id} />)}\n  </'}
        <span className="tag">ReachScroll</span>
        {'>\n  <'}
        <span className="tag">ReachButton</span>
        {'>Delete</'}
        <span className="tag">ReachButton</span>
        {'>\n</'}
        <span className="tag">ReachLight</span>
        {'>'}
      </CodeBlock>
      <p className="rlp-note">
        The selection stays yours: mark each row with <code>data-reach-key</code> and pass the selected keys. The first
        press arms, the second calls <code>onConfirm</code> with the keys. Escape, a tap outside or a selection change
        disarms. If <code>onConfirm</code> rejects, the rows unfold.
      </p>
    </div>
  )
}
