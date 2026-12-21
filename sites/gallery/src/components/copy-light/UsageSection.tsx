import { CodeBlock } from '../../shared/CodeBlock'

const USAGE_CODE = `import { CopyLight, maskValue } from 'copy-light'

<CopyLight label="Invite link" value={inviteUrl} />
<CopyLight label="Secret key" value={key} display={maskValue(key)} />`

export function UsageSection() {
  return (
    <div className="section">
      <h2 className="label">Usage</h2>
      <CodeBlock code={USAGE_CODE}>
        <span className="comment">import</span>
        {' { '}
        <span className="tag">CopyLight</span>
        {', maskValue } '}
        <span className="comment">from</span> <span className="accent">'copy-light'</span>
        {'\n\n<'}
        <span className="tag">CopyLight</span>
        {' label='}
        <span className="accent">"Invite link"</span>
        {' value={inviteUrl} />\n<'}
        <span className="tag">CopyLight</span>
        {' label='}
        <span className="accent">"Secret key"</span>
        {' value={key} display={maskValue(key)} />'}
      </CodeBlock>
      <p className="clp-note">
        The light runs only after the clipboard write succeeds. A value with a newline becomes a block scanned line by
        line; <code>display</code> shows a masked view while the full <code>value</code> is copied.
      </p>
    </div>
  )
}
