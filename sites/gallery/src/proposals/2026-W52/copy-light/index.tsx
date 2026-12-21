import { useEffect, useId, useRef, useState } from 'react'
import './styles.css'

// Copy light. A beam reads the copied value from start to end and ends in the
// button. The lit text is a duplicate layer revealed by clip-path behind the
// beam, then faded out as an afterglow.

const SWEEP_MS = 420
const GLOW_MS = 900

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
    // fall through to the legacy path
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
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

function CopyIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="5.25" y="5.25" width="8" height="8" rx="2" />
      <path d="M10.75 5.25V4.5a1.75 1.75 0 0 0-1.75-1.75H4.5A1.75 1.75 0 0 0 2.75 4.5V9a1.75 1.75 0 0 0 1.75 1.75h.75" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

type Kind = 'line' | 'block'

interface CopyRowProps {
  label: string
  value: string
  /** What the row shows; defaults to the value. A masked key shows dots. */
  display?: string
  kind: Kind
  reduced: boolean
  announce: (t: string) => void
  summary: (v: string) => string
}

function CopyRow({ label, value, display, kind, reduced, announce, summary }: CopyRowProps) {
  const id = useId()
  const boxRef = useRef<HTMLDivElement>(null)
  const moverRef = useRef<HTMLDivElement>(null)
  const litRef = useRef<HTMLDivElement>(null)
  const beamRef = useRef<HTMLSpanElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const [readout, setReadout] = useState('')
  const [catchN, setCatchN] = useState(0)
  const timer = useRef(0)
  const shown = display ?? value

  useEffect(() => () => clearTimeout(timer.current), [])

  const sweep = () => {
    const box = boxRef.current
    const mover = moverRef.current
    const lit = litRef.current
    const beam = beamRef.current
    if (!box || !mover || !lit || !beam) return
    if (reduced) {
      lit.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: GLOW_MS, easing: 'ease-out' })
      return
    }
    const easing = 'cubic-bezier(0.45, 0, 0.25, 1)'
    if (kind === 'line') {
      // Hidden tail: slide the text under the beam so it passes in view.
      const overflow = Math.max(0, (textRef.current?.scrollWidth ?? 0) - box.clientWidth + 24)
      const travel = SWEEP_MS + Math.min(500, overflow * 1.6)
      if (overflow > 0) {
        mover.animate(
          [
            { transform: 'translateX(0)' },
            { transform: `translateX(${-overflow}px)`, offset: 0.85 },
            { transform: `translateX(${-overflow}px)`, offset: 0.92 },
            { transform: 'translateX(0)' },
          ],
          { duration: travel + 700, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
        )
      }
      lit.animate(
        [
          { clipPath: 'inset(0 100% 0 0)', opacity: 1 },
          { clipPath: 'inset(0 0% 0 0)', opacity: 1, offset: travel / (travel + GLOW_MS) },
          { clipPath: 'inset(0 0% 0 0)', opacity: 0 },
        ],
        { duration: travel + GLOW_MS, easing: 'linear' },
      )
      beam.animate(
        [
          { transform: 'translateX(-24px)', opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { transform: `translateX(${box.clientWidth}px)`, opacity: 1, offset: 0.92 },
          { transform: `translateX(${box.clientWidth + 8}px)`, opacity: 0 },
        ],
        { duration: travel, easing },
      )
      timer.current = window.setTimeout(() => setCatchN((n) => n + 1), travel * 0.9)
    } else {
      const h = box.clientHeight
      const travel = SWEEP_MS + 160
      lit.animate(
        [
          { clipPath: 'inset(0 0 100% 0)', opacity: 1 },
          { clipPath: 'inset(0 0 0% 0)', opacity: 1, offset: travel / (travel + GLOW_MS) },
          { clipPath: 'inset(0 0 0% 0)', opacity: 0 },
        ],
        { duration: travel + GLOW_MS, easing: 'linear' },
      )
      beam.animate(
        [
          { transform: 'translateY(-12px)', opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { transform: `translateY(${h}px)`, opacity: 1, offset: 0.92 },
          { transform: `translateY(${h + 6}px)`, opacity: 0 },
        ],
        { duration: travel, easing },
      )
      timer.current = window.setTimeout(() => setCatchN((n) => n + 1), travel * 0.9)
    }
  }

  const copy = async () => {
    clearTimeout(timer.current)
    const ok = await writeClipboard(value)
    if (ok) {
      sweep()
      setState('copied')
      setReadout(summary(value))
      announce(`${label} copied.`)
      window.setTimeout(() => setState((s) => (s === 'copied' ? 'idle' : s)), 2200)
    } else {
      setState('failed')
      setReadout('Clipboard blocked: selected, press Ctrl or Cmd C')
      announce(`Could not copy ${label}. The text is selected; copy it manually.`)
      const el = textRef.current
      if (el) {
        const range = document.createRange()
        range.selectNodeContents(el)
        const sel = window.getSelection()
        sel?.removeAllRanges()
        sel?.addRange(range)
      }
    }
  }

  const content =
    kind === 'block' ? (
      shown.split('\n').map((line, i) => (
        <span className="cl-line" key={i}>
          <span className="cl-ln">{i + 1}</span>
          {line || ' '}
        </span>
      ))
    ) : (
      <Masked text={shown} />
    )

  return (
    <div className="cl-row" data-kind={kind} data-state={state}>
      <div className="cl-row-head">
        <span className="cl-label" id={`${id}-label`}>
          {label}
        </span>
        <span className="cl-readout" aria-hidden="true">
          {state === 'idle' ? `${value.length} chars` : readout}
        </span>
      </div>
      <div className="cl-field">
        <div className="cl-box" ref={boxRef}>
          <div className="cl-mover" ref={moverRef}>
            <div className="cl-text" ref={textRef} aria-labelledby={`${id}-label`}>
              {content}
            </div>
            <div className="cl-text cl-lit" ref={litRef} aria-hidden="true">
              {content}
            </div>
          </div>
          <span className="cl-beam" ref={beamRef} aria-hidden="true" />
        </div>
        <button
          type="button"
          className="cl-btn"
          onClick={copy}
          aria-label={`Copy ${label.toLowerCase()}`}
          data-copied={state === 'copied' || undefined}
        >
          <span key={catchN} className="cl-catch" data-on={catchN > 0 || undefined} aria-hidden="true" />
          <span className="cl-icon cl-icon-copy">
            <CopyIcon />
          </span>
          <span className="cl-icon cl-icon-check">
            <CheckIcon />
          </span>
        </button>
      </div>
    </div>
  )
}

/** Dots render as their own spans so each one lights as the beam passes. */
function Masked({ text }: { text: string }) {
  const parts = text.split(/(•+)/)
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('•') ? (
          <span className="cl-dots" key={i}>
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  )
}

const KEY = 'acme_live_T9eKx2vRb7LmN4pQs8WcY3jFd6GhA0uZt3f'
const LINK = 'https://acme.app/join/7f3K-q9Lm-2xVb?ref=team&role=editor'
const CODE = `npm install sync-switch
import { SyncSwitch } from 'sync-switch'
<SyncSwitch label="Email alerts" onSave={save} />`

export default function Prototype() {
  const reduced = usePrefersReducedMotion()
  const [live, setLive] = useState('')
  const masked = `${KEY.slice(0, 10)}${'•'.repeat(12)}${KEY.slice(-4)}`

  return (
    <div className="cl">
      <div className="cl-card">
        <div className="cl-head">
          <p className="cl-eyebrow">Developers · API</p>
          <h2 className="cl-title">Connect your app</h2>
        </div>
        <div className="cl-list">
          <CopyRow
            label="Secret key"
            value={KEY}
            display={masked}
            kind="line"
            reduced={reduced}
            announce={setLive}
            summary={(v) => `Copied ${v.length} chars · …${v.slice(-4)}`}
          />
          <CopyRow
            label="Invite link"
            value={LINK}
            kind="line"
            reduced={reduced}
            announce={setLive}
            summary={(v) => `Copied ${v.length} chars · full link`}
          />
          <CopyRow
            label="Install"
            value={CODE}
            kind="block"
            reduced={reduced}
            announce={setLive}
            summary={(v) => `Copied ${v.split('\n').length} lines`}
          />
        </div>
      </div>
      <p className="cl-hint" aria-hidden="true">
        copies for real · paste somewhere to check
      </p>
      <p className="cl-sr" role="status">
        {live}
      </p>
    </div>
  )
}
