import { useState } from 'react'
import { CopyLight, maskValue, type CopyStatus } from 'copy-light'
import { CodeBlock } from '../../shared/CodeBlock'
import { DEMO_CODE, DEMO_KEY, DEMO_LINK } from './LiveDemo'

type Theme = 'dark' | 'light'
type Kind = 'link' | 'masked' | 'block'
type Hue = 'mint' | 'sky' | 'amber'

const HUES: Record<Hue, number> = { mint: 165, sky: 230, amber: 75 }

export function Playground() {
  const [theme, setTheme] = useState<Theme>('dark')
  const [kind, setKind] = useState<Kind>('link')
  const [hue, setHue] = useState<Hue>('mint')
  const [copies, setCopies] = useState(0)

  const value = kind === 'block' ? DEMO_CODE : kind === 'masked' ? DEMO_KEY : DEMO_LINK
  const label = kind === 'block' ? 'Install' : kind === 'masked' ? 'Secret key' : 'Invite link'
  const onStatus = (s: CopyStatus) => s.phase === 'copied' && setCopies((n) => n + 1)

  const valueCode = kind === 'block' ? '{snippet}' : kind === 'masked' ? '{key}' : '{url}'
  const extra = [
    kind === 'masked' ? ' display={maskValue(key)}' : '',
    theme === 'light' ? ' theme="light"' : '',
    hue !== 'mint' ? ` hue={${HUES[hue]}}` : '',
  ].join('')
  const code = `<CopyLight label="${label}" value=${valueCode}${extra} />`

  return (
    <div className="section">
      <h2 className="label">Playground</h2>

      <Row name="theme" options={['dark', 'light']} value={theme} onChange={setTheme} />
      <Row name="value" options={['link', 'masked', 'block']} value={kind} onChange={setKind} />
      <Row name="hue" options={['mint', 'sky', 'amber']} value={hue} onChange={setHue} />

      <div className={`clp-play${theme === 'light' ? ' is-light' : ''}`}>
        <CopyLight
          key={kind}
          label={label}
          value={value}
          display={kind === 'masked' ? maskValue(DEMO_KEY) : undefined}
          theme={theme}
          hue={HUES[hue]}
          onStatusChange={onStatus}
        />
        <span className="clp-play-count" aria-hidden="true">
          {copies} {copies === 1 ? 'copy' : 'copies'}
        </span>
      </div>

      <CodeBlock code={code}>
        {'<'}
        <span className="tag">CopyLight</span>
        {' label='}
        <span className="accent">"{label}"</span>
        {` value=${valueCode}`}
        {kind === 'masked' && ' display={maskValue(key)}'}
        {theme === 'light' && (
          <>
            {' theme='}
            <span className="accent">"light"</span>
          </>
        )}
        {hue !== 'mint' && ` hue={${HUES[hue]}}`}
        {' />'}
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
