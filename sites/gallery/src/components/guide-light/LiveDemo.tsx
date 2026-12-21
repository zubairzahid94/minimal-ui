import { useState } from 'react'
import { GuideField, GuideLight, GuideSubmit } from 'guide-light'

// Native constraint validation only: required, minLength, type="email",
// type="url" and a required select and checkbox. No validation code.
export function LiveDemo() {
  const [created, setCreated] = useState(false)

  return (
    <div className="glp-demo">
      <div className="glp-card">
        <div className="glp-head">
          <p className="glp-eyebrow">Onboarding</p>
          <h2 className="glp-title">Create a workspace</h2>
        </div>
        <GuideLight
          className="glp-form"
          onValidSubmit={(e) => {
            e.preventDefault()
            setCreated(true)
          }}
          onReset={() => setCreated(false)}
          onInput={() => setCreated(false)}
        >
          <GuideField className="glp-field">
            <label className="glp-label" htmlFor="glp-name">
              Workspace name
            </label>
            <input
              className="glp-input"
              id="glp-name"
              name="workspace"
              autoComplete="organization"
              placeholder="Acme"
              required
              minLength={2}
            />
          </GuideField>
          <GuideField className="glp-field">
            <label className="glp-label" htmlFor="glp-email">
              Work email
            </label>
            <input
              className="glp-input"
              id="glp-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@company.com"
              required
            />
          </GuideField>
          <GuideField className="glp-field">
            <label className="glp-label" htmlFor="glp-site">
              Website (optional)
            </label>
            <input
              className="glp-input"
              id="glp-site"
              name="website"
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="https://acme.com"
            />
          </GuideField>
          <GuideField className="glp-field">
            <label className="glp-label" htmlFor="glp-team">
              Team size
            </label>
            <select className="glp-input" id="glp-team" name="team" required defaultValue="">
              <option value="">Choose…</option>
              <option value="1">Just me</option>
              <option value="2-10">2 to 10</option>
              <option value="11-50">11 to 50</option>
              <option value="51+">51 or more</option>
            </select>
          </GuideField>
          <GuideField className="glp-field">
            <label className="glp-check">
              <input type="checkbox" name="terms" required />
              <span>I agree to the terms</span>
            </label>
          </GuideField>
          <div className="glp-actions">
            <GuideSubmit className="glp-submit">{created ? 'Workspace created' : 'Create workspace'}</GuideSubmit>
            {created && (
              <button type="reset" className="glp-reset">
                Start over
              </button>
            )}
          </div>
        </GuideLight>
      </div>
      <p className="glp-hint">Press Create with the fields empty, then fix them one by one.</p>
    </div>
  )
}
