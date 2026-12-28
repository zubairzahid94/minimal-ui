import { useState } from 'react'
import { ReachButton, ReachLight, ReachScroll } from 'reach-light'
import { useSelection } from './useSelection'

interface Message {
  id: number
  from: string
  subject: string
  time: string
}

const SENDERS = ['Linear', 'Stripe', 'Mara Ortiz', 'GitHub', 'Figma', 'Vercel', 'Sam Lee', 'Notion', 'Calendar', 'Ana Ruiz', 'Sentry', 'Slack']
const SUBJECTS = [
  'Weekly cycle summary',
  'Your invoice is ready',
  'Re: launch checklist',
  'New review requested',
  'Comments on Onboarding v3',
  'Deployment succeeded',
  'Lunch on Thursday?',
  'Page shared with you',
  'Design sync moved to 3pm',
  'Contract draft, second pass',
  'New issue in production',
  'Unread messages in #design',
]

export function makeInbox(): Message[] {
  return Array.from({ length: 24 }, (_, i) => ({
    id: i + 1,
    from: SENDERS[i % SENDERS.length],
    subject: SUBJECTS[(i * 5) % SUBJECTS.length],
    time: `${9 + Math.floor(i / 4)}:${String((i * 17) % 60).padStart(2, '0')}`,
  }))
}

// Some selected rows in view, some scrolled away: the case Reach light is for.
const START = [2, 3, 5, 14, 19, 22]

export function LiveDemo() {
  const [rows, setRows] = useState(makeInbox)
  const { selected, setSelected, toggle } = useSelection(rows, START)

  const reset = () => {
    setRows(makeInbox())
    setSelected(new Set(START))
  }

  return (
    <div className="rlp-demo">
      <ReachLight
        className="rlp-card"
        selected={selected}
        noun="message"
        onConfirm={(keys) => {
          setRows((r) => r.filter((m) => !keys.includes(String(m.id))))
          setSelected(new Set())
        }}
      >
        <header className="rlp-head">
          <div>
            <p className="rlp-eyebrow">Inbox</p>
            <h2 className="rlp-title">Messages</h2>
          </div>
          <span className="rlp-readout">{selected.size} selected</span>
        </header>
        <ReachScroll className="rlp-frame">
          <ul className="rlp-list" aria-label="Messages">
            {rows.map((m) => (
              <MessageRow key={m.id} m={m} on={selected.has(m.id)} toggle={toggle} />
            ))}
            {rows.length === 0 && <li className="rlp-empty">Inbox zero.</li>}
          </ul>
        </ReachScroll>
        <div className="rlp-bar">
          <button type="button" className="rlp-ghost" onClick={() => setSelected(new Set())} disabled={selected.size === 0}>
            Clear
          </button>
          <button type="button" className="rlp-ghost" onClick={reset}>
            Reset demo
          </button>
          <ReachButton className="rlp-action">Delete</ReachButton>
        </div>
      </ReachLight>
      <p className="rlp-hint">Press Delete once to see its reach, again to delete. Shift-click selects a range.</p>
    </div>
  )
}

function MessageRow({ m, on, toggle }: { m: Message; on: boolean; toggle: (id: number, range: boolean) => void }) {
  return (
    <li className="rlp-row" data-reach-key={m.id} data-on={on || undefined}>
      <label
        className="rlp-hit"
        onClick={(e) => {
          e.preventDefault()
          toggle(m.id, e.shiftKey)
        }}
      >
        <input
          type="checkbox"
          className="rlp-check"
          checked={on}
          onChange={() => {}}
          onKeyDown={(e) => {
            if (e.key === ' ') {
              e.preventDefault()
              toggle(m.id, e.shiftKey)
            }
          }}
          aria-label={`${m.from}: ${m.subject}`}
        />
        <span className="rlp-from" aria-hidden="true">
          {m.from}
        </span>
        <span className="rlp-subject" aria-hidden="true">
          {m.subject}
        </span>
        <span className="rlp-time" aria-hidden="true">
          {m.time}
        </span>
      </label>
    </li>
  )
}
