import { CodeBlock } from './CodeBlock'

const INSTALL_CODE = 'npm install hold-to-confirm'

export function InstallSection() {
  return (
    <div className="section">
      <div className="label">Install</div>
      <CodeBlock code={INSTALL_CODE}>{INSTALL_CODE}</CodeBlock>
    </div>
  )
}
