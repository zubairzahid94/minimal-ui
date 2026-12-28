import { useState } from 'react'
import { FilterLight } from '../src'

const ITEMS = Array.from({ length: 14 }, (_, i) => ({
  id: i + 1,
  title: `Issue ${i + 1}`,
  resolved: i % 3 === 0,
  bot: i % 4 === 1,
}))

export function App() {
  const [active, setActive] = useState<string[]>([])
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 40, maxWidth: 440, background: '#111', color: '#eee', minHeight: '100vh' }}>
      <h1>filter-light dev harness</h1>
      <FilterLight
        items={ITEMS}
        getKey={(i) => i.id}
        filters={[
          { id: 'resolved', label: 'Hide resolved', match: (i) => i.resolved },
          { id: 'bot', label: 'Hide bots', match: (i) => i.bot },
        ]}
        active={active}
        onActiveChange={setActive}
        renderItem={(i) => <div style={{ padding: '10px 0', borderTop: '1px solid #222' }}>{i.title}</div>}
      />
      <p>active: {active.join(', ') || 'none'}</p>
      <section style={{ background: '#fff', color: '#111', padding: 16, borderRadius: 12, marginTop: 24 }}>
        <FilterLight
          theme="light"
          items={ITEMS.slice(0, 6)}
          getKey={(i) => i.id}
          filters={[{ id: 'resolved', label: 'Hide resolved', match: (i) => i.resolved }]}
          renderItem={(i) => <div style={{ padding: '8px 0' }}>{i.title}</div>}
        />
      </section>
    </div>
  )
}
