import { SyncSwitch } from 'sync-switch'
import { fakeSave } from './network'

// Feature flags on a light admin card, at the small size. One flag is locked
// by policy and always fails, so the rollback shows in context.
const FLAGS = [
  { key: 'new-checkout', name: 'New checkout', env: 'production · 100%', on: true, locked: false },
  { key: 'search-v2', name: 'Search v2', env: 'production · 25%', on: false, locked: false },
  { key: 'billing-v2', name: 'Billing v2', env: 'locked by an admin', on: false, locked: true },
]

export function InContextExample() {
  return (
    <div className="ssp-light">
      <div className="ssp-light-head">
        <b>Feature flags</b>
        <span>acme-web · production</span>
      </div>
      <ul className="ssp-flags">
        {FLAGS.map((f) => (
          <li key={f.key}>
            <div>
              <span className="ssp-flag-name" id={`flag-${f.key}`}>
                {f.name}
              </span>
              <span className="ssp-flag-env">{f.env}</span>
            </div>
            <SyncSwitch
              aria-labelledby={`flag-${f.key}`}
              label={f.name}
              theme="light"
              size="sm"
              hue={155}
              defaultChecked={f.on}
              onCheckedChange={() => fakeSave(600, f.locked)}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
