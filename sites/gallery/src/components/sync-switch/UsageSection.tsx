import { CodeBlock } from '../../shared/CodeBlock'

const USAGE_CODE = `import { SyncSwitch } from 'sync-switch'

<SyncSwitch
  label="Login alerts"
  checked={settings.loginAlerts}
  onCheckedChange={(next) => api.updateSettings({ loginAlerts: next })}
/>`

export function UsageSection() {
  return (
    <div className="section">
      <h2 className="label">Usage</h2>
      <CodeBlock code={USAGE_CODE}>
        <span className="comment">import</span>
        {' { '}
        <span className="tag">SyncSwitch</span>
        {' } '}
        <span className="comment">from</span> <span className="accent">'sync-switch'</span>
        {'\n\n<'}
        <span className="tag">SyncSwitch</span>
        {'\n  label='}
        <span className="accent">"Login alerts"</span>
        {'\n  checked={settings.loginAlerts}\n  onCheckedChange={(next) => api.updateSettings({ loginAlerts: next })}\n/>'}
      </CodeBlock>
      <p className="ssp-note">
        Resolve the promise and the switch latches; reject it and the switch springs back to <code>checked</code>.
        Pass <code>onStatusChange</code> for a readout and a Retry.
      </p>
    </div>
  )
}
