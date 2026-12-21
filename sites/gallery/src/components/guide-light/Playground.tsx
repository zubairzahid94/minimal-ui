import { useState } from 'react'
import { GuideField, GuideLight, GuideSubmit } from 'guide-light'
import { CodeBlock } from '../../shared/CodeBlock'

type Theme = 'dark' | 'light'
type Hue = 'cyan' | 'green' | 'violet'
type Count = 'on' | 'off'

const HUES: Record<Hue, number> = { cyan: 200, green: 155, violet: 290 }

export function Playground() {
  const [theme, setTheme] = useState<Theme>('dark')
  const [hue, setHue] = useState<Hue>('cyan')
  const [count, setCount] = useState<Count>('on')

  const props = [theme === 'light' ? ' theme="light"' : '', hue !== 'cyan' ? ` hue={${HUES[hue]}}` : ''].join('')
  const code = `<GuideLight${props} onValidSubmit={save}>
  <GuideField>
    <label htmlFor="email">Email</label>
    <input id="email" type="email" required />
  </GuideField>
  <GuideField>
    <label><input type="checkbox" required /> I agree</label>
  </GuideField>
  <GuideSubmit${count === 'off' ? ' count={false}' : ''}>Sign up</GuideSubmit>
</GuideLight>`

  return (
    <div className="section">
      <h2 className="label">Playground</h2>

      <Row name="theme" options={['dark', 'light']} value={theme} onChange={setTheme} />
      <Row name="hue" options={['cyan', 'green', 'violet']} value={hue} onChange={setHue} />
      <Row name="count" options={['on', 'off']} value={count} onChange={setCount} />

      <div className={`glp-play${theme === 'light' ? ' is-light' : ''}`}>
        <GuideLight theme={theme} hue={HUES[hue]} className="glp-play-form" onValidSubmit={(e) => e.preventDefault()}>
          <GuideField>
            <label className="glp-play-label" htmlFor="glp-play-email">
              Email
            </label>
            <input className="glp-play-input" id="glp-play-email" type="email" inputMode="email" autoComplete="email" required />
          </GuideField>
          <GuideField>
            <label className="glp-play-check">
              <input type="checkbox" required /> I agree
            </label>
          </GuideField>
          <GuideSubmit count={count === 'on'}>Sign up</GuideSubmit>
        </GuideLight>
      </div>

      <CodeBlock code={code}>
        {'<'}
        <span className="tag">GuideLight</span>
        {theme === 'light' && (
          <>
            {' theme='}
            <span className="accent">"light"</span>
          </>
        )}
        {hue !== 'cyan' && ` hue={${HUES[hue]}}`}
        {' onValidSubmit={save}>\n  <'}
        <span className="tag">GuideField</span>
        {'>\n    <label htmlFor='}
        <span className="accent">"email"</span>
        {'>Email</label>\n    <input id='}
        <span className="accent">"email"</span>
        {' type='}
        <span className="accent">"email"</span>
        {' required />\n  </'}
        <span className="tag">GuideField</span>
        {'>\n  <'}
        <span className="tag">GuideField</span>
        {'>\n    <label><input type='}
        <span className="accent">"checkbox"</span>
        {' required /> I agree</label>\n  </'}
        <span className="tag">GuideField</span>
        {'>\n  <'}
        <span className="tag">GuideSubmit</span>
        {count === 'off' && ' count={false}'}
        {'>Sign up</'}
        <span className="tag">GuideSubmit</span>
        {'>\n</'}
        <span className="tag">GuideLight</span>
        {'>'}
      </CodeBlock>
    </div>
  )
}

function Row<T extends string>({
  name,
  options,
  value,
  onChange,
}: {
  name: string
  options: T[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="play-row">
      <span className="key">{name}</span>
      <div className="toggle" role="group" aria-label={name}>
        {options.map((o) => (
          <button key={o} type="button" className={o === value ? 'active' : ''} aria-pressed={o === value} onClick={() => onChange(o)}>
            {o}
          </button>
        ))}
      </div>
    </div>
  )
}
