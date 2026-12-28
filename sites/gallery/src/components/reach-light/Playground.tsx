import { useState } from 'react'
import { ReachButton, ReachLight, ReachScroll } from 'reach-light'
import { CodeBlock } from '../../shared/CodeBlock'
import { makeInbox } from './LiveDemo'

type Theme = 'dark' | 'light'
type Hue = 'ember' | 'rose' | 'sky'
type OnOff = 'on' | 'off'

const HUES: Record<Hue, number> = { ember: 30, rose: 0, sky: 240 }
const START = [1, 9, 15, 20]

export function Playground() {
  const [theme, setTheme] = useState<Theme>('dark')
  const [hue, setHue] = useState<Hue>('ember')
  const [rail, setRail] = useState<OnOff>('on')
  const [edges, setEdges] = useState<OnOff>('on')
  const [rows, setRows] = useState(() => makeInbox().slice(0, 20))
  const [selected, setSelected] = useState<Set<number>>(new Set(START))
  const [armed, setArmed] = useState(false)

  const toggle = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const rootExtra = [theme === 'light' ? ' theme="light"' : '', hue !== 'ember' ? ` hue={${HUES[hue]}}` : ''].join('')
  const scrollExtra = [rail === 'off' ? ' rail={false}' : '', edges === 'off' ? ' edges={false}' : ''].join('')
  const code = `<ReachLight selected={ids} onConfirm={remove}${rootExtra}>
  <ReachScroll${scrollExtra}>…</ReachScroll>
  <ReachButton>Delete</ReachButton>
</ReachLight>`

  return (
    <div className="section">
      <h2 className="label">Playground</h2>

      <Row name="theme" options={['dark', 'light']} value={theme} onChange={setTheme} />
      <Row name="hue" options={['ember', 'rose', 'sky']} value={hue} onChange={setHue} />
      <Row name="rail" options={['on', 'off']} value={rail} onChange={setRail} />
      <Row name="edges" options={['on', 'off']} value={edges} onChange={setEdges} />

      <ReachLight
        className={`rlp-play${theme === 'light' ? ' is-light' : ''}`}
        theme={theme}
        hue={HUES[hue]}
        selected={selected}
        noun="message"
        onArmedChange={setArmed}
        onConfirm={(keys) => {
          setRows((r) => r.filter((m) => !keys.includes(String(m.id))))
          setSelected(new Set())
        }}
      >
        <ReachScroll className="rlp-play-frame" rail={rail === 'on'} edges={edges === 'on'}>
          <ul className="rlp-play-list" aria-label="Playground messages">
            {rows.map((m) => (
              <li key={m.id} data-reach-key={m.id}>
                <label>
                  <input type="checkbox" checked={selected.has(m.id)} onChange={() => toggle(m.id)} />
                  <span>{m.from}</span>
                  <span className="rlp-play-sub">{m.subject}</span>
                </label>
              </li>
            ))}
          </ul>
        </ReachScroll>
        <div className="rlp-play-bar">
          <span className="rlp-play-state" aria-hidden="true">
            {armed ? 'armed' : 'idle'}
          </span>
          <button
            type="button"
            className="rlp-play-reset"
            onClick={() => {
              setRows(makeInbox().slice(0, 20))
              setSelected(new Set(START))
            }}
          >
            Reset
          </button>
          <ReachButton>Delete</ReachButton>
        </div>
      </ReachLight>

      <CodeBlock code={code}>
        {'<'}
        <span className="tag">ReachLight</span>
        {' selected={ids} onConfirm={remove}'}
        {theme === 'light' && (
          <>
            {' theme='}
            <span className="accent">"light"</span>
          </>
        )}
        {hue !== 'ember' && ` hue={${HUES[hue]}}`}
        {'>\n  <'}
        <span className="tag">ReachScroll</span>
        {scrollExtra}
        {'>…</'}
        <span className="tag">ReachScroll</span>
        {'>\n  <'}
        <span className="tag">ReachButton</span>
        {'>Delete</'}
        <span className="tag">ReachButton</span>
        {'>\n</'}
        <span className="tag">ReachLight</span>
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
