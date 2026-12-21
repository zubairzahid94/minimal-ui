import { CodeBlock } from '../../shared/CodeBlock'

const USAGE_CODE = `import {
  GuideLight,
  GuideField,
  GuideSubmit,
} from 'guide-light'

<GuideLight onValidSubmit={(e) => { e.preventDefault(); save() }}>
  <GuideField>
    <label htmlFor="email">Work email</label>
    <input id="email" type="email" required />
  </GuideField>
  <GuideField error={errors.card ?? null}>
    <label htmlFor="card">Card number</label>
    <input id="card" />
  </GuideField>
  <GuideSubmit>Create workspace</GuideSubmit>
</GuideLight>`

export function UsageSection() {
  return (
    <div className="section">
      <h2 className="label">Usage</h2>
      <CodeBlock code={USAGE_CODE}>
        <span className="comment">import</span>
        {' {\n  '}
        <span className="tag">GuideLight</span>
        {',\n  '}
        <span className="tag">GuideField</span>
        {',\n  '}
        <span className="tag">GuideSubmit</span>
        {',\n} '}
        <span className="comment">from</span> <span className="accent">'guide-light'</span>
        {'\n\n<'}
        <span className="tag">GuideLight</span>
        {' onValidSubmit={(e) => { e.preventDefault(); save() }}>\n  <'}
        <span className="tag">GuideField</span>
        {'>\n    <label htmlFor='}
        <span className="accent">"email"</span>
        {'>Work email</label>\n    <input id='}
        <span className="accent">"email"</span>
        {' type='}
        <span className="accent">"email"</span>
        {' required />\n  </'}
        <span className="tag">GuideField</span>
        {'>\n  <'}
        <span className="tag">GuideField</span>
        {' error={errors.card ?? null}>\n    <label htmlFor='}
        <span className="accent">"card"</span>
        {'>Card number</label>\n    <input id='}
        <span className="accent">"card"</span>
        {' />\n  </'}
        <span className="tag">GuideField</span>
        {'>\n  <'}
        <span className="tag">GuideSubmit</span>
        {'>Create workspace</'}
        <span className="tag">GuideSubmit</span>
        {'>\n</'}
        <span className="tag">GuideLight</span>
        {'>'}
      </CodeBlock>
      <p className="glp-note">
        Fields use native validity (<code>required</code>, <code>type="email"</code>, <code>pattern</code>) unless you
        pass <code>error</code>: a string fails the field and is shown under it, <code>null</code> passes it.
      </p>
    </div>
  )
}
