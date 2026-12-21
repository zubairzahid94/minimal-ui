import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import './styles.css'

// Guide light. Submit sends a spark up the rail to the first invalid field.
// The rail runs at x = 15px inside the body; every field owns a node on it at
// its input's vertical center, and the submit button owns the bottom node.

type FieldId = 'name' | 'email' | 'website' | 'team' | 'terms'
type Values = Record<FieldId, string | boolean>

interface FieldDef {
  id: FieldId
  label: string
  required: boolean
  check: (v: Values) => string | null
}

const FIELDS: FieldDef[] = [
  {
    id: 'name',
    label: 'Workspace name',
    required: true,
    check: (v) => (String(v.name).trim().length < 2 ? 'Give the workspace a name of at least 2 characters.' : null),
  },
  {
    id: 'email',
    label: 'Work email',
    required: true,
    check: (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v.email).trim()) ? null : 'Enter an email like you@company.com.',
  },
  {
    id: 'website',
    label: 'Website (optional)',
    required: false,
    check: (v) => {
      const s = String(v.website).trim()
      return s === '' || /^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/.test(s) ? null : 'That does not look like a web address.'
    },
  },
  {
    id: 'team',
    label: 'Team size',
    required: true,
    check: (v) => (v.team === '' ? 'Pick a team size.' : null),
  },
  {
    id: 'terms',
    label: 'I agree to the terms',
    required: true,
    check: (v) => (v.terms ? null : 'Accept the terms to continue.'),
  },
]

const EMPTY: Values = { name: '', email: '', website: '', team: '', terms: false }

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

type Phase = 'idle' | 'guiding' | 'done'

export default function Prototype() {
  const uid = useId()
  const reduced = usePrefersReducedMotion()
  const [values, setValues] = useState<Values>(EMPTY)
  const [attempted, setAttempted] = useState(false)
  // The field the light currently points at, and the fields it has pointed at.
  const [target, setTarget] = useState<FieldId | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [status, setStatus] = useState('')
  const [nodes, setNodes] = useState<Record<string, number>>({})
  const [doneStep, setDoneStep] = useState(-1)

  const bodyRef = useRef<HTMLDivElement>(null)
  const sparkRef = useRef<HTMLDivElement>(null)
  const trailRef = useRef<HTMLDivElement>(null)
  const inputRefs = useRef<Record<string, HTMLElement | null>>({})
  const anchorRefs = useRef<Record<string, HTMLElement | null>>({})
  const buttonRef = useRef<HTMLButtonElement>(null)
  const run = useRef(0)

  const errors = Object.fromEntries(FIELDS.map((f) => [f.id, f.check(values)])) as Record<FieldId, string | null>
  const required = FIELDS.filter((f) => f.required)
  const left = FIELDS.filter((f) => errors[f.id]).length
  const doneCount = required.filter((f) => !errors[f.id]).length

  // Measure each node's y inside the body, so the rail, nodes and spark agree.
  useLayoutEffect(() => {
    const measure = () => {
      const body = bodyRef.current
      if (!body) return
      const top = body.getBoundingClientRect().top
      const next: Record<string, number> = {}
      for (const f of FIELDS) {
        const el = anchorRefs.current[f.id]
        if (el) {
          const r = el.getBoundingClientRect()
          next[f.id] = r.top - top + r.height / 2
        }
      }
      const b = buttonRef.current
      if (b) {
        const r = b.getBoundingClientRect()
        next.submit = r.top - top + r.height / 2
      }
      setNodes((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (bodyRef.current) ro.observe(bodyRef.current)
    return () => ro.disconnect()
  })

  useEffect(() => () => void run.current++, [])

  const set = (id: FieldId, v: string | boolean) => {
    setValues((prev) => ({ ...prev, [id]: v }))
    if (phase === 'done') setPhase('idle')
  }

  // Fly the spark from one node to another; resolves on arrival.
  const fly = (from: number, to: number, tone: 'warn' | 'ok') =>
    new Promise<void>((resolve) => {
      const spark = sparkRef.current
      const trail = trailRef.current
      if (!spark || !trail || reduced) return resolve()
      const dist = Math.abs(from - to)
      const duration = Math.min(720, 260 + dist * 0.9)
      const easing = 'cubic-bezier(0.65, 0, 0.35, 1)'
      spark.dataset.tone = tone
      trail.dataset.tone = tone
      const up = to < from
      trail.style.top = `${Math.min(from, to)}px`
      trail.style.height = `${dist}px`
      trail.style.transformOrigin = up ? 'bottom' : 'top'
      spark.animate(
        [
          { transform: `translate(-50%, ${from}px) scale(0.6)`, opacity: 0 },
          { transform: `translate(-50%, ${from}px) scale(1)`, opacity: 1, offset: 0.08 },
          { transform: `translate(-50%, ${to}px) scale(1)`, opacity: 1, offset: 0.92 },
          { transform: `translate(-50%, ${to}px) scale(1.6)`, opacity: 0 },
        ],
        { duration: duration + 160, easing: 'linear', fill: 'both' },
      )
      trail.animate(
        [
          { transform: 'scaleY(0)', opacity: 1 },
          { transform: 'scaleY(1)', opacity: 1, offset: 0.7 },
          { transform: 'scaleY(1)', opacity: 0 },
        ],
        { duration: duration + 420, easing, fill: 'both' },
      )
      window.setTimeout(resolve, duration)
    })

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const id = ++run.current
    setAttempted(true)
    const firstBad = FIELDS.find((f) => errors[f.id])
    const fromY = nodes.submit ?? 0

    if (firstBad) {
      setPhase('guiding')
      const toY = nodes[firstBad.id] ?? 0
      setStatus(`${left} ${left === 1 ? 'field needs' : 'fields need'} attention. ${firstBad.label}: ${errors[firstBad.id]}`)
      const input = inputRefs.current[firstBad.id]
      // Bring the target into view first, so the light lands where you can see it.
      const rect = input?.getBoundingClientRect()
      if (rect && (rect.top < 64 || rect.bottom > window.innerHeight - 24)) {
        input?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
      }
      setTarget(null)
      await fly(fromY, toY, 'warn')
      if (run.current !== id) return
      setTarget(firstBad.id)
      setPhase('idle')
      input?.focus({ preventScroll: true })
      return
    }

    // Everything passes: light runs down through every node into the button.
    setTarget(null)
    setPhase('guiding')
    setStatus('Workspace created.')
    const order = FIELDS.map((f) => nodes[f.id] ?? 0)
    if (reduced) {
      setDoneStep(FIELDS.length)
    } else {
      for (let i = 0; i < order.length; i++) {
        setDoneStep(i)
        const next = i + 1 < order.length ? order[i + 1] : fromY
        await fly(order[i], next, 'ok')
        if (run.current !== id) return
      }
      setDoneStep(FIELDS.length)
    }
    setPhase('done')
  }

  const reset = () => {
    run.current++
    setValues(EMPTY)
    setAttempted(false)
    setTarget(null)
    setPhase('idle')
    setDoneStep(-1)
    setStatus('Form cleared.')
    window.setTimeout(() => inputRefs.current.name?.focus(), 0)
  }

  const railTop = nodes[FIELDS[0].id] ?? 0
  const railBottom = nodes.submit ?? 0

  return (
    <div className="gl">
      <form className="gl-card" noValidate onSubmit={onSubmit} aria-labelledby={`${uid}-title`}>
        <div className="gl-head">
          <p className="gl-eyebrow">Onboarding</p>
          <h2 className="gl-title" id={`${uid}-title`}>
            Create a workspace
          </h2>
        </div>

        <div className="gl-body" ref={bodyRef} data-phase={phase}>
          <div className="gl-rail" aria-hidden="true" style={{ top: railTop, height: Math.max(0, railBottom - railTop) }} />
          <div className="gl-trail" ref={trailRef} aria-hidden="true" />
          {FIELDS.map((f, i) => {
            const bad = attempted && !!errors[f.id]
            const state =
              phase === 'done' || doneStep >= i
                ? 'ok'
                : target === f.id
                  ? 'target'
                  : bad
                    ? 'bad'
                    : !errors[f.id] && f.required && attempted
                      ? 'ok'
                      : 'idle'
            return (
              <span
                key={f.id}
                className="gl-node"
                data-state={state}
                data-optional={!f.required || undefined}
                aria-hidden="true"
                style={{ top: nodes[f.id] ?? 0 }}
              />
            )
          })}
          <span
            className="gl-node gl-node-submit"
            data-state={phase === 'done' ? 'ok' : 'idle'}
            aria-hidden="true"
            style={{ top: railBottom }}
          />
          <div className="gl-spark" ref={sparkRef} aria-hidden="true" />

          {FIELDS.map((f) => {
            const bad = attempted && !!errors[f.id]
            const errId = `${uid}-${f.id}-err`
            const common = {
              id: `${uid}-${f.id}`,
              'aria-invalid': bad || undefined,
              'aria-describedby': bad ? errId : undefined,
              'aria-required': f.required || undefined,
            }
            return (
              <div
                key={f.id}
                className="gl-field"
                data-target={target === f.id || undefined}
                data-bad={bad || undefined}
                data-kind={f.id === 'terms' ? 'check' : undefined}
              >
                {f.id === 'terms' ? (
                  <label className="gl-check" htmlFor={common.id}>
                    <input
                      {...common}
                      ref={(el) => {
                        inputRefs.current[f.id] = el
                        anchorRefs.current[f.id] = el
                      }}
                      type="checkbox"
                      checked={values.terms as boolean}
                      onChange={(e) => set('terms', e.target.checked)}
                    />
                    <span>{f.label}</span>
                  </label>
                ) : (
                  <>
                    <label className="gl-label" htmlFor={common.id}>
                      {f.label}
                    </label>
                    {f.id === 'team' ? (
                      <select
                        {...common}
                        ref={(el) => {
                          inputRefs.current[f.id] = el
                          anchorRefs.current[f.id] = el
                        }}
                        className="gl-input"
                        value={values.team as string}
                        onChange={(e) => set('team', e.target.value)}
                      >
                        <option value="">Choose…</option>
                        <option value="1">Just me</option>
                        <option value="2-10">2 to 10</option>
                        <option value="11-50">11 to 50</option>
                        <option value="51+">51 or more</option>
                      </select>
                    ) : (
                      <input
                        {...common}
                        ref={(el) => {
                          inputRefs.current[f.id] = el
                          anchorRefs.current[f.id] = el
                        }}
                        className="gl-input"
                        type={f.id === 'email' ? 'email' : f.id === 'website' ? 'url' : 'text'}
                        inputMode={f.id === 'email' ? 'email' : f.id === 'website' ? 'url' : undefined}
                        autoComplete={f.id === 'email' ? 'email' : f.id === 'website' ? 'url' : 'organization'}
                        name={f.id}
                        value={values[f.id] as string}
                        placeholder={f.id === 'website' ? 'acme.com' : f.id === 'email' ? 'you@company.com' : 'Acme'}
                        onChange={(e) => set(f.id, e.target.value)}
                      />
                    )}
                  </>
                )}
                <div className="gl-err-wrap">
                  <p className="gl-err" id={errId}>
                    {bad ? errors[f.id] : ''}
                  </p>
                </div>
              </div>
            )
          })}

          <div className="gl-actions">
            <button ref={buttonRef} type="submit" className="gl-submit" data-done={phase === 'done' || undefined}>
              <span className="gl-submit-fill" aria-hidden="true" style={{ scale: `${doneCount / required.length} 1` }} />
              <span className="gl-submit-label">{phase === 'done' ? 'Workspace created' : 'Create workspace'}</span>
              <span className="gl-submit-count" aria-hidden="true">
                {phase === 'done' ? 'OK' : `${doneCount}/${required.length}`}
              </span>
            </button>
            {phase === 'done' && (
              <button type="button" className="gl-reset" onClick={reset}>
                Start over
              </button>
            )}
          </div>
        </div>
      </form>
      <p className="gl-readout" aria-hidden="true">
        {attempted ? (left === 0 ? 'all fields pass' : `${left} left · light points at the first`) : 'press Create with fields empty'}
      </p>
      <p className="gl-sr" role="status">
        {status}
      </p>
    </div>
  )
}
