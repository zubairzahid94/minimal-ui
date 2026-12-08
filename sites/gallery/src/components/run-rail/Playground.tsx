import { useState } from 'react'
import { RunRail } from '@zubairzahid94/run-rail'
import { CodeBlock } from '../../shared/CodeBlock'
import { AGENT_STEPS } from './steps'
import { useDemoRun } from './useDemoRun'

type Theme = 'dark' | 'light'
type Palette = 'spectrum' | 'ocean' | 'sunset'

const THEMES: Theme[] = ['dark', 'light']
const PALETTES: Record<Palette, [number, number] | undefined> = {
  spectrum: undefined,
  ocean: [250, 195],
  sunset: [60, 15],
}

export function Playground() {
  const [theme, setTheme] = useState<Theme>('dark')
  const [palette, setPalette] = useState<Palette>('spectrum')
  const [fail, setFail] = useState(false)
  const run = useDemoRun(AGENT_STEPS.slice(0, 4), fail ? 2 : null)
  const hues = PALETTES[palette]

  const props = [theme === 'light' ? ' theme="light"' : '', hues ? ` hues={[${hues[0]}, ${hues[1]}]}` : ''].join('')
  const code = `<RunRail steps={steps}${props} />`

  return (
    <div className="section">
      <h2 className="label">Playground</h2>

      <Row name="theme" options={THEMES} value={theme} onChange={setTheme} />
      <Row name="hues" options={Object.keys(PALETTES) as Palette[]} value={palette} onChange={setPalette} />
      <Row
        name="run"
        options={['succeeds', 'step 3 fails']}
        value={fail ? 'step 3 fails' : 'succeeds'}
        onChange={(v) => setFail(v === 'step 3 fails')}
      />

      <div className={`rrp-play${theme === 'light' ? ' is-light' : ''}`}>
        <RunRail steps={run.steps} theme={theme} hues={hues} label="Playground run" />
        <button type="button" className="rrp-btn rrp-btn-primary rrp-play-btn" onClick={run.run}>
          {run.running ? 'Restart' : 'Run'}
        </button>
      </div>

      <CodeBlock code={code}>
        {'<'}
        <span className="tag">RunRail</span>
        {' steps={steps}'}
        {theme === 'light' && (
          <>
            {' theme='}
            <span className="accent">"light"</span>
          </>
        )}
        {hues && ` hues={[${hues[0]}, ${hues[1]}]}`}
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
