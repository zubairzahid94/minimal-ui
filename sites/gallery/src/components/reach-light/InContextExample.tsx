import { useState } from 'react'
import { ReachButton, ReachLight, ReachScroll } from 'reach-light'

// Removing members from a team, on a light settings card.
const PEOPLE = [
  'Ana Ruiz', 'Ben Okafor', 'Chloe Martin', 'Dev Patel', 'Elif Yilmaz', 'Felix Wong', 'Grace Kim', 'Hugo Silva',
  'Ines Costa', 'Jonas Berg', 'Kira Novak', 'Leo Marsh', 'Mina Haddad', 'Noah Fischer',
].map((name, i) => ({ id: i + 1, name, role: i % 4 === 0 ? 'Admin' : 'Member', handle: name.split(' ')[0].toLowerCase() }))

export function InContextExample() {
  const [people, setPeople] = useState(PEOPLE)
  const [selected, setSelected] = useState<Set<number>>(new Set([4, 11, 13]))

  const toggle = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <ReachLight
      className="rlp-light"
      theme="light"
      hue={25}
      verb="Remove"
      noun="member"
      selected={selected}
      onConfirm={(keys) => {
        setPeople((p) => p.filter((x) => !keys.includes(String(x.id))))
        setSelected(new Set())
      }}
    >
      <div className="rlp-light-head">
        <b>Team members</b>
        <span>{people.length} people</span>
      </div>
      <ReachScroll className="rlp-light-frame">
        <ul className="rlp-light-list" aria-label="Team members">
          {people.map((p) => (
            <li key={p.id} data-reach-key={p.id} className="rlp-light-row">
              <label>
                <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggle(p.id)} />
                <span className="rlp-avatar" aria-hidden="true">
                  {p.name[0]}
                </span>
                <span className="rlp-person">
                  <b>{p.name}</b>
                  <span>@{p.handle}</span>
                </span>
                <span className="rlp-role">{p.role}</span>
              </label>
            </li>
          ))}
        </ul>
      </ReachScroll>
      <div className="rlp-light-bar">
        <button type="button" className="rlp-light-reset" onClick={() => { setPeople(PEOPLE); setSelected(new Set([4, 11, 13])) }}>
          Reset
        </button>
        <ReachButton>Remove</ReachButton>
      </div>
    </ReachLight>
  )
}
