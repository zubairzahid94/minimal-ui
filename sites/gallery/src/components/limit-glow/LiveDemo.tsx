import { useState } from 'react'
import { LimitGlow } from 'limit-glow'

const SAMPLE =
  'Shipping today: the new billing page is live for every workspace. Invoices now group by project, and you can download a year of them at once.'
const MORE = ' Also new: per-seat pricing on Team, and CSV exports.'

export function LiveDemo() {
  const [text, setText] = useState(SAMPLE)
  const [error, setError] = useState('')
  const [posted, setPosted] = useState(false)

  const post = (over: boolean, remaining: number) => {
    if (over) {
      setError(`Shorten it by ${-remaining} characters to post.`)
      return
    }
    if (!text.trim()) return
    setError('')
    setPosted(true)
    setText('')
    window.setTimeout(() => setPosted(false), 1600)
  }

  return (
    <div className="lgp-demo">
      <LimitGlow
        max={280}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          if (error) setError('')
        }}
        placeholder="What shipped today?"
        aria-describedby="lgp-demo-error"
        header={
          <label className="lgp-label" htmlFor="lgp-demo-input">
            New post
          </label>
        }
        id="lgp-demo-input"
        footer={({ over, remaining, ratio }) => (
          <div className="lgp-foot">
            <button type="button" className="lgp-ghost" onClick={() => setText((t) => (t + MORE).trimStart())}>
              Add a sentence
            </button>
            <span className={`lgp-count${ratio >= 0.8 ? ' is-shown' : ''}${over ? ' is-over' : ''}`} aria-hidden="true">
              {remaining}
            </span>
            <button type="button" className="lgp-send" onClick={() => post(over, remaining)}>
              <span className={`lgp-send-label${posted ? ' is-hidden' : ''}`}>Post</span>
              <span className={`lgp-send-label${posted ? '' : ' is-hidden'}`} aria-hidden={!posted}>
                Posted
              </span>
            </button>
          </div>
        )}
      />
      <p id="lgp-demo-error" className="lgp-error" role="alert">
        {error}
      </p>
      <p className="demo-caption">type, paste or tap “Add a sentence” twice to go over</p>
    </div>
  )
}
