import { CodeBlock } from './CodeBlock'

export function InstallSection({ pkg }: { pkg: string }) {
  const code = `npm install ${pkg}`
  return (
    <div className="section">
      <h2 className="label">Install</h2>
      <CodeBlock code={code}>{code}</CodeBlock>
    </div>
  )
}
