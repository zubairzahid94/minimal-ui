import { useState } from 'react'
import { FilterLight } from 'filter-light'
import { CodeBlock } from '../../shared/CodeBlock'
import { ISSUES, ISSUE_FILTERS, IssueRow } from './issues'

type Theme = 'dark' | 'light'
type Hue = 'sky' | 'mint' | 'amber'

const HUES: Record<Hue, number> = { sky: 250, mint: 165, amber: 75 }

export function Playground() {
  const [theme, setTheme] = useState<Theme>('dark')
  const [hue, setHue] = useState<Hue>('sky')
  const [active, setActive] = useState<string[]>([])

  const extra = [theme === 'light' ? ' theme="light"' : '', hue !== 'sky' ? ` hue={${HUES[hue]}}` : ''].join('')
  const activeCode = `[${active.map((a) => `'${a}'`).join(', ')}]`
  const code = `<FilterLight
  items={issues} getKey={getKey}
  filters={filters} renderItem={renderItem}
  active={${activeCode}} onActiveChange={setActive}${extra}
/>`

  return (
    <div className="section">
      <h2 className="label">Playground</h2>

      <Row name="theme" options={['dark', 'light']} value={theme} onChange={setTheme} />
      <Row name="hue" options={['sky', 'mint', 'amber']} value={hue} onChange={setHue} />
      <div className="play-row">
        <span className="key">active</span>
        <div className="toggle" role="group" aria-label="active">
          <button type="button" className={active.length === 0 ? 'active' : ''} aria-pressed={active.length === 0} onClick={() => setActive([])}>
            none
          </button>
          <button
            type="button"
            className={active.length === ISSUE_FILTERS.length ? 'active' : ''}
            aria-pressed={active.length === ISSUE_FILTERS.length}
            onClick={() => setActive(ISSUE_FILTERS.map((f) => f.id))}
          >
            all
          </button>
        </div>
      </div>

      <div className={`flp-play${theme === 'light' ? ' is-light' : ''}`}>
        <FilterLight
          className="flp-filter"
          items={ISSUES.slice(0, 8)}
          getKey={(i) => i.id}
          filters={ISSUE_FILTERS}
          active={active}
          onActiveChange={setActive}
          label="Hide issues"
          listLabel="Issues"
          theme={theme}
          hue={HUES[hue]}
          renderItem={(i) => <IssueRow issue={i} />}
        />
      </div>

      <CodeBlock code={code}>
        {'<'}
        <span className="tag">FilterLight</span>
        {'\n  items={issues} getKey={getKey}\n  filters={filters} renderItem={renderItem}\n  active={'}
        <span className="accent">{activeCode}</span>
        {'} onActiveChange={setActive}'}
        {theme === 'light' && (
          <>
            {' theme='}
            <span className="accent">"light"</span>
          </>
        )}
        {hue !== 'sky' && ` hue={${HUES[hue]}}`}
        {'\n/>'}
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
