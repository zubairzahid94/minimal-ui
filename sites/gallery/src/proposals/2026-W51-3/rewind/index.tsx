import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import './styles.css'

interface Version {
  text: string
  at: number
}

// A seeded past, so the field has history the first time you open it:
// someone typed a description word by word, then revised it.
function seedHistory(): Version[] {
  const now = Date.now()
  const out: Version[] = []
  const push = (text: string) => out.push({ text, at: 0 })
  const typeOut = (base: string, add: string) => {
    let cur = base
    for (const w of add.split(/(?<=\s)/)) {
      cur += w
      push(cur)
    }
    return cur
  }
  let t = typeOut('', 'Bright corner studio near the river, with tall windows and a small balcony. ')
  t = typeOut(t, 'Five minutes from the tram. ')
  t = t.replace('a small balcony', 'a balcony that gets the evening sun')
  push(t)
  t = t.replace('Five minutes', 'Two minutes')
  push(t)
  t = typeOut(t, 'Furnished, pets welcome, ')
  t = typeOut(t, 'available from March.')
  t = t.replace('Bright corner studio', 'Quiet corner studio')
  push(t)
  // Spread the versions over the last nine minutes.
  out.forEach((v, i) => (v.at = now - (out.length - i) * (9 * 60_000) / out.length))
  return out
}

const tokens = (s: string) => s.split(/(\s+)/).filter(Boolean)

type Part = { text: string; kind: 'same' | 'gone' | 'later' }

// Word-level diff of an old version against now. "gone": in that version,
// deleted since (restoring brings it back). "later": added since (restoring
// removes it).
function diff(oldText: string, newText: string): Part[] {
  const a = tokens(oldText)
  const b = tokens(newText)
  const m = a.length
  const n = b.length
  const lcs: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
  for (let i = m - 1; i >= 0; i--)
    for (let j = n - 1; j >= 0; j--) lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
  const parts: Part[] = []
  let i = 0
  let j = 0
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      parts.push({ text: a[i++], kind: 'same' })
      j++
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) parts.push({ text: a[i++], kind: 'gone' })
    else parts.push({ text: b[j++], kind: 'later' })
  }
  while (i < m) parts.push({ text: a[i++], kind: 'gone' })
  while (j < n) parts.push({ text: b[j++], kind: 'later' })
  return parts
}

// Keys that survive scrubbing: the nth occurrence of a word of a kind keeps
// its key, so only words that change kind mount (and fade in).
function keyed(parts: Part[]) {
  const seen = new Map<string, number>()
  return parts.map((part) => {
    const id = `${part.kind}:${part.text}`
    const n = seen.get(id) ?? 0
    seen.set(id, n + 1)
    return { part, key: `${id}:${n}` }
  })
}

const wordCount = (s: string) => (s.match(/\S+/g) ?? []).length

function ago(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 10) return 'just now'
  if (s < 60) return `${s}s ago`
  return `${Math.round(s / 60)}m ago`
}

export default function Rewind() {
  const [history, setHistory] = useState<Version[]>(seedHistory)
  const [text, setText] = useState(() => history[history.length - 1].text)
  const [index, setIndex] = useState(history.length - 1)
  const [message, setMessage] = useState('')
  const idle = useRef(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const latest = history.length - 1
  const scrubbing = index < latest
  const [, setClock] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setClock((n) => n + 1), 5000)
    return () => window.clearInterval(id)
  }, [])

  // Keep a version at every word boundary, and after a pause in typing.
  const commit = (value: string) => {
    setHistory((h) => {
      if (h[h.length - 1].text === value) return h
      const next = [...h, { text: value, at: Date.now() }].slice(-300)
      setIndex(next.length - 1)
      return next
    })
  }

  const onChange = (value: string) => {
    setText(value)
    window.clearTimeout(idle.current)
    if (/[\s.,;!?]$/.test(value)) commit(value)
    else idle.current = window.setTimeout(() => commit(value), 700)
  }

  useEffect(() => () => window.clearTimeout(idle.current), [])

  const current = scrubbing ? history[index].text : text
  const parts = useMemo(() => (scrubbing ? diff(history[index].text, text) : []), [scrubbing, history, index, text])
  const delta = wordCount(current) - wordCount(text)

  const restore = () => {
    const v = history[index].text
    setText(v)
    commit(v)
    setMessage(`Restored version ${index + 1}`)
    requestAnimationFrame(() => textareaRef.current?.focus())
  }

  const backToNow = () => {
    setIndex(latest)
    setMessage('Back to the current text')
  }

  const readout = scrubbing
    ? `Version ${index + 1} of ${history.length} · ${ago(Date.now() - history[index].at)} · ${
        delta === 0 ? 'same length' : `${Math.abs(delta)} word${Math.abs(delta) === 1 ? '' : 's'} ${delta < 0 ? 'fewer' : 'more'}`
      }`
    : `Now · ${history.length} versions kept`

  return (
    <div className="rw">
      <div className="rw-card">
        <header className="rw-head">
          <p className="rw-eyebrow">Listing</p>
          <label className="rw-title" htmlFor="rw-text">
            Description
          </label>
        </header>

        <div className={`rw-field${scrubbing ? ' is-scrubbing' : ''}`}>
          <textarea
            id="rw-text"
            ref={textareaRef}
            className="rw-input"
            value={text}
            onChange={(e) => onChange(e.target.value)}
            rows={5}
            hidden={scrubbing}
          />
          {scrubbing && (
            <div className="rw-preview" aria-live="off">
              {keyed(parts).map(({ part, key }) => (
                <span key={key} className={`rw-tok is-${part.kind}`}>
                  {part.text}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="rw-scrub">
          <div className="rw-track" aria-hidden="true">
            {history.map((v, i) => (
              <i
                key={i}
                className={i <= index ? 'is-past' : undefined}
                style={{ left: `${(i / Math.max(1, latest)) * 100}%` } as CSSProperties}
              />
            ))}
            <span className="rw-fill" style={{ width: `${(index / Math.max(1, latest)) * 100}%` }} />
          </div>
          <input
            type="range"
            className="rw-range"
            min={0}
            max={latest}
            step={1}
            value={index}
            aria-label="Rewind through versions"
            aria-valuetext={readout}
            onChange={(e) => setIndex(Number(e.target.value))}
            onPointerUp={() => scrubbing && setMessage(readout)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') backToNow()
            }}
          />
        </div>

        <div className="rw-foot">
          <span className="rw-readout">{readout}</span>
          <div className={`rw-actions${scrubbing ? ' is-shown' : ''}`} {...((scrubbing ? {} : { inert: '' }) as Record<string, string>)}>
            <button type="button" className="rw-btn" onClick={backToNow}>
              Back to now
            </button>
            <button type="button" className="rw-btn rw-btn-primary" onClick={restore}>
              Restore
            </button>
          </div>
        </div>
      </div>
      <p className="rw-hint">
        Type or edit the description, then drag the scrubber back. Struck words are ones you added later; highlighted
        words are ones you deleted since. Restore brings that version back.
      </p>

      <div role="status" className="rw-sr">
        {message}
      </div>
    </div>
  )
}
