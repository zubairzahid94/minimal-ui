import { useState } from 'react'
import { SyncSwitch, type SyncStatus } from 'sync-switch'
import { CodeBlock } from '../../shared/CodeBlock'
import { fakeSave, readout } from './network'

type Theme = 'dark' | 'light'
type Size = 'md' | 'sm'
type Hue = 'sky' | 'green' | 'violet'
type Outcome = 'saves' | 'slow' | 'fails'

const HUES: Record<Hue, number> = { sky: 220, green: 155, violet: 290 }

export function Playground() {
  const [theme, setTheme] = useState<Theme>('dark')
  const [size, setSize] = useState<Size>('md')
  const [hue, setHue] = useState<Hue>('sky')
  const [outcome, setOutcome] = useState<Outcome>('saves')
  const [status, setStatus] = useState<SyncStatus | null>(null)

  const save = () => fakeSave(outcome === 'slow' ? 2400 : 800, outcome === 'fails')

  const props = [
    theme === 'light' ? ' theme="light"' : '',
    size === 'sm' ? ' size="sm"' : '',
    hue !== 'sky' ? ` hue={${HUES[hue]}}` : '',
  ].join('')
  const code = `<SyncSwitch label="Login alerts"${props} onCheckedChange={save} />`

  return (
    <div className="section">
      <h2 className="label">Playground</h2>

      <Row name="theme" options={['dark', 'light']} value={theme} onChange={setTheme} />
      <Row name="size" options={['md', 'sm']} value={size} onChange={setSize} />
      <Row name="hue" options={['sky', 'green', 'violet']} value={hue} onChange={setHue} />
      <Row name="save" options={['saves', 'slow', 'fails']} value={outcome} onChange={setOutcome} />

      <div className={`ssp-play${theme === 'light' ? ' is-light' : ''}`}>
        <span className="ssp-play-label" id="ssp-play-label">
          Login alerts
        </span>
        <span className="ssp-play-status" aria-hidden="true">
          {readout(status?.phase, status?.duration)}
        </span>
        <SyncSwitch
          aria-labelledby="ssp-play-label"
          label="Login alerts"
          theme={theme}
          size={size}
          hue={HUES[hue]}
          onCheckedChange={save}
          onStatusChange={setStatus}
        />
      </div>

      <CodeBlock code={code}>
        {'<'}
        <span className="tag">SyncSwitch</span>
        {' label='}
        <span className="accent">"Login alerts"</span>
        {theme === 'light' && (
          <>
            {' theme='}
            <span className="accent">"light"</span>
          </>
        )}
        {size === 'sm' && (
          <>
            {' size='}
            <span className="accent">"sm"</span>
          </>
        )}
        {hue !== 'sky' && ` hue={${HUES[hue]}}`}
        {' onCheckedChange={save} />'}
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
