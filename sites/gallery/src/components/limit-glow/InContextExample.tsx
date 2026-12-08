import { useState } from 'react'
import { LimitGlow } from 'limit-glow'

// A search-result preview beside the field: the description Google shows is
// about 160 characters, so the field's limit is the preview's limit.
const START = 'Invoices that group by project, a year of exports in one click, and per-seat pricing on Team. Billing that finally reads like your'

export function InContextExample() {
  const [text, setText] = useState(START)
  const shown = [...text].slice(0, 160).join('')

  return (
    <div className="lgp-context">
      <div className="lgp-context-head">
        <b>Search preview</b>
        <span>Settings · SEO</span>
      </div>
      <LimitGlow
        max={160}
        rows={3}
        radius={14}
        value={text}
        onChange={(e) => setText(e.target.value)}
        header={
          <label className="lgp-label" htmlFor="lgp-meta">
            Meta description
          </label>
        }
        id="lgp-meta"
        style={{ fontSize: 15, lineHeight: '22px' }}
      />
      <div className="lgp-serp" aria-label="Search result preview">
        <span className="lgp-serp-url">acme.com › billing</span>
        <span className="lgp-serp-title">Billing that reads like your business · Acme</span>
        <span className="lgp-serp-desc">
          {shown}
          {[...text].length > 160 ? ' ...' : ''}
        </span>
      </div>
    </div>
  )
}
