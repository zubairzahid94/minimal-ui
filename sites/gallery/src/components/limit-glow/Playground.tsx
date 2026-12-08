import { useState } from 'react'
import { LimitGlow } from 'limit-glow'
import { CodeBlock } from '../../shared/CodeBlock'

type Max = 60 | 140 | 280
type Theme = 'dark' | 'light'

const MAXES: Max[] = [60, 140, 280]
const THEMES: Theme[] = ['dark', 'light']
const SPILLS = [true, false]

export function Playground() {
  const [max, setMax] = useState<Max>(60)
  const [theme, setTheme] = useState<Theme>('dark')
  const [spill, setSpill] = useState(true)
  const [text, setText] = useState('Tap here and keep typing past the limit to watch it spill.')

  const props = [`max={${max}}`, theme === 'light' ? 'theme="light"' : '', spill ? '' : 'spill={false}'].filter(Boolean)
  const code = `<LimitGlow ${props.join(' ')}\n  value={text}\n  onChange={(e) => setText(e.target.value)}\n/>`

  return (
    <div className="section">
      <h2 className="label">Playground</h2>

      <div className="play-row">
        <span className="key">max</span>
        <div className="toggle" role="group" aria-label="max">
          {MAXES.map((m) => (
            <button key={m} type="button" className={m === max ? 'active' : ''} aria-pressed={m === max} onClick={() => setMax(m)}>
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="play-row">
        <span className="key">theme</span>
        <div className="toggle" role="group" aria-label="theme">
          {THEMES.map((t) => (
            <button key={t} type="button" className={t === theme ? 'active' : ''} aria-pressed={t === theme} onClick={() => setTheme(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="play-row">
        <span className="key">spill</span>
        <div className="toggle" role="group" aria-label="spill">
          {SPILLS.map((s) => (
            <button key={String(s)} type="button" className={s === spill ? 'active' : ''} aria-pressed={s === spill} onClick={() => setSpill(s)}>
              {String(s)}
            </button>
          ))}
        </div>
      </div>

      <div className={`play-preview lgp-play${theme === 'light' ? ' is-light' : ''}`}>
        <LimitGlow
          max={max}
          theme={theme}
          spill={spill}
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Playground field"
          className="lgp-play-field"
        />
      </div>

      <CodeBlock code={code}>
        {'<'}
        <span className="tag">LimitGlow</span>
        {` max={${max}}`}
        {theme === 'light' && (
          <>
            {' theme='}
            <span className="accent">"light"</span>
          </>
        )}
        {spill ? '' : ' spill={false}'}
        {'\n  value={text}\n  onChange={(e) => setText(e.target.value)}\n/>'}
      </CodeBlock>
    </div>
  )
}
