import { useEffect, useId, useRef, useState } from 'react'
import './styles.css'

// Paste light. On paste the raw text appears as a strip above the field:
// kept characters pour into the field, removed ones light amber, carry a
// label and fall away. A receipt below the field keeps the summary and Undo.

type Kind = 'keep' | 'swap' | 'drop' | 'over'
interface Cell {
  raw: string
  kind: Kind
  /** What the cell turns into when swapped. */
  to?: string
  /** Short visible label for invisible or replaced characters. */
  tag?: string
}

const INVISIBLE: Record<string, string> = {
  '\u200B': 'ZWSP',
  '\u200C': 'ZWNJ',
  '\u2060': 'WJ',
  '\uFEFF': 'BOM',
  '\u200E': 'LRM',
  '\u200F': 'RLM',
  '\u00AD': 'SHY',
}
const SWAPS: Record<string, [string, string]> = {
  '\u00A0': [' ', 'NBSP'],
  '\u2018': ["'", '‘'],
  '\u2019': ["'", '’'],
  '\u201C': ['"', '“'],
  '\u201D': ['"', '”'],
  '\u2013': ['-', '–'],
  '\u2014': ['-', 'EM'],
}

interface FieldSpec {
  id: string
  label: string
  placeholder: string
  max?: number
  /** Field-specific normalisation of a kept character. */
  shape?: (c: string) => string | null
  inputMode?: 'text' | 'email'
  sample: string
  sampleLabel: string
}

const FIELDS: FieldSpec[] = [
  {
    id: 'key',
    label: 'License key',
    placeholder: 'XXXXX-XXXXX-XXXXX-XXXXX',
    max: 23,
    shape: (c) => (/[a-z0-9-]/i.test(c) ? c.toUpperCase() : c === ' ' ? null : c),
    sample: ' 7KQ2M-\u200BP9XLT-4RV8N–C3WZD\u00A0 \nthanks!',
    sampleLabel: 'key from a chat',
  },
  {
    id: 'promo',
    label: 'Promo code',
    placeholder: 'WINTER25',
    max: 16,
    shape: (c) => (c === ' ' ? null : c.toUpperCase()),
    sample: '\u201CWINTER25\u201D ',
    sampleLabel: 'code in quotes',
  },
  {
    id: 'email',
    label: 'Email',
    placeholder: 'you@company.com',
    inputMode: 'email',
    shape: (c) => (c === ' ' ? null : c),
    sample: '\uFEFFmara.ortiz@acme.co\u200B  ',
    sampleLabel: 'email from a PDF',
  },
]

function classify(text: string, spec: FieldSpec): Cell[] {
  const cells: Cell[] = []
  let kept = 0
  const chars = [...text]
  // Trim: leading and trailing whitespace drop as their own reason.
  let start = 0
  let end = chars.length
  const isWs = (c: string) => /\s/.test(c) || c in INVISIBLE
  while (start < end && isWs(chars[start])) start++
  while (end > start && isWs(chars[end - 1])) end--
  chars.forEach((c, i) => {
    const edge = i < start || i >= end
    if (c in INVISIBLE) return cells.push({ raw: c, kind: 'drop', tag: INVISIBLE[c] })
    if (c === '\n' || c === '\r' || c === '\t') return cells.push({ raw: c, kind: 'drop', tag: c === '\t' ? 'TAB' : '↵' })
    if (edge && /\s/.test(c)) return cells.push({ raw: c, kind: 'drop', tag: c === '\u00A0' ? 'NBSP' : '␣' })
    let out = c
    let tag: string | undefined
    if (c in SWAPS) {
      ;[out, tag] = SWAPS[c]
    }
    const shaped = spec.shape ? spec.shape(out) : out
    if (shaped === null) return cells.push({ raw: c, kind: 'drop', tag: tag ?? '␣' })
    // Quotes around a code are noise, not part of it.
    if ((out === '"' || out === "'") && spec.id !== 'email') return cells.push({ raw: c, kind: 'drop', tag: tag ?? c })
    if (spec.max !== undefined && kept >= spec.max) return cells.push({ raw: c, kind: 'over', tag: c === ' ' ? '␣' : undefined })
    kept++
    if (shaped !== c) return cells.push({ raw: c, kind: 'swap', to: shaped, tag: tag ?? (shaped.toUpperCase() === c.toUpperCase() ? undefined : c) })
    cells.push({ raw: c, kind: 'keep' })
  })
  return cells
}

function summarise(cells: Cell[]): string {
  const counts = new Map<string, number>()
  const add = (k: string) => counts.set(k, (counts.get(k) ?? 0) + 1)
  for (const c of cells) {
    if (c.kind === 'over') add('past the limit')
    else if (c.kind === 'drop') {
      if (c.tag && ['ZWSP', 'ZWNJ', 'WJ', 'BOM', 'LRM', 'RLM', 'SHY'].includes(c.tag)) add('invisible')
      else if (c.tag === '↵' || c.tag === 'TAB') add('line break')
      else if (c.tag === '␣' || c.tag === 'NBSP') add('space')
      else add('quote')
    } else if (c.kind === 'swap' && c.tag) add('replaced')
  }
  const plural = (n: number, w: string) => (w === 'past the limit' ? `${n} ${w}` : `${n} ${w}${n === 1 ? '' : 's'}`)
  return [...counts].map(([w, n]) => plural(n, w)).join(', ')
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fall through
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch {
    return false
  }
}

function PasteField({ spec, announce, reduced }: { spec: FieldSpec; announce: (t: string) => void; reduced: boolean }) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState('')
  const [cells, setCells] = useState<Cell[] | null>(null)
  const [run, setRun] = useState(0)
  const [receipt, setReceipt] = useState<{ text: string; before: string; raw: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const raw = e.clipboardData.getData('text')
    if (!raw) return
    const cs = classify(raw, spec)
    const cleaned = cs.filter((c) => c.kind === 'keep' || c.kind === 'swap').map((c) => c.to ?? c.raw).join('')
    const changed = cs.some((c) => c.kind !== 'keep')
    if (!changed) {
      setReceipt(null)
      return // a clean paste needs no ceremony
    }
    e.preventDefault()
    const el = e.currentTarget
    const s = el.selectionStart ?? value.length
    const t = el.selectionEnd ?? value.length
    let next = value.slice(0, s) + cleaned + value.slice(t)
    if (spec.max !== undefined) next = next.slice(0, spec.max)
    const before = value
    setValue(next)
    setCells(cs)
    setRun((n) => n + 1)
    const text = summarise(cs)
    setReceipt({ text, before, raw })
    announce(`Pasted into ${spec.label}. Removed ${text}.`)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCells(null), reduced ? 1600 : 2200)
    requestAnimationFrame(() => {
      const pos = Math.min(s + cleaned.length, next.length)
      el.setSelectionRange(pos, pos)
    })
  }

  const undo = () => {
    if (!receipt) return
    setValue(receipt.before + receipt.raw)
    setReceipt(null)
    setCells(null)
    announce(`Restored the raw paste in ${spec.label}.`)
    inputRef.current?.focus()
  }

  const copySample = async () => {
    const ok = await writeClipboard(spec.sample)
    if (ok) {
      setCopied(true)
      announce(`Copied a messy ${spec.sampleLabel}. Paste it into ${spec.label}.`)
      window.setTimeout(() => setCopied(false), 1600)
    }
  }

  return (
    <div className="pl-field" data-dirty={receipt ? true : undefined}>
      <div className="pl-field-head">
        <label className="pl-label" htmlFor={id}>
          {spec.label}
        </label>
        <button type="button" className="pl-sample" onClick={copySample}>
          {copied ? 'Copied, now paste' : `Copy a ${spec.sampleLabel}`}
        </button>
      </div>

      <div className="pl-well">
        {cells && (
          <div className="pl-strip" key={run} aria-hidden="true" data-reduced={reduced || undefined}>
            {cells.map((c, i) => (
              <span
                key={i}
                className="pl-cell"
                data-kind={c.kind}
                style={{ '--i': i, '--n': cells.length } as React.CSSProperties}
              >
                <span className="pl-glyph">{c.tag && c.kind !== 'keep' && !(c.kind === 'swap' && !c.tag) ? c.tag : c.to ?? (c.raw === ' ' ? '\u00A0' : c.raw)}</span>
              </span>
            ))}
          </div>
        )}
        <input
          ref={inputRef}
          id={id}
          className="pl-input"
          value={value}
          placeholder={spec.placeholder}
          maxLength={spec.max}
          inputMode={spec.inputMode}
          type="text"
          autoComplete="off"
          autoCapitalize={spec.id === 'email' ? 'none' : 'characters'}
          spellCheck={false}
          onPaste={onPaste}
          onChange={(e) => {
            setValue(e.target.value)
          }}
          aria-describedby={`${id}-receipt`}
          data-flash={cells ? run : undefined}
        />
        {spec.max !== undefined && (
          <span className="pl-count" aria-hidden="true">
            {value.length}/{spec.max}
          </span>
        )}
      </div>

      <div className="pl-receipt" id={`${id}-receipt`}>
        {receipt ? (
          <>
            <span className="pl-receipt-text">Cleaned: {receipt.text}</span>
            <button type="button" className="pl-undo" onClick={undo}>
              Undo
            </button>
          </>
        ) : (
          <span className="pl-receipt-idle">Paste here, by keyboard or long press</span>
        )}
      </div>
    </div>
  )
}

export default function Prototype() {
  const reduced = usePrefersReducedMotion()
  const [live, setLive] = useState('')
  return (
    <div className="pl">
      <div className="pl-card">
        <div className="pl-head">
          <p className="pl-eyebrow">Account · Activate</p>
          <h2 className="pl-title">Redeem your license</h2>
        </div>
        <div className="pl-list">
          {FIELDS.map((f) => (
            <PasteField key={f.id} spec={f} announce={setLive} reduced={reduced} />
          ))}
        </div>
      </div>
      <p className="pl-hint" aria-hidden="true">
        copy a messy sample, paste it into its field · amber is what the field threw out
      </p>
      <p className="pl-sr" role="status">
        {live}
      </p>
    </div>
  )
}
