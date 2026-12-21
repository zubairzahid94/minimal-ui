import { CopyLight, maskValue } from 'copy-light'

// A fake key: shaped like an API key, but not like any real provider's.
export const DEMO_KEY = 'acme_live_T9eKx2vRb7LmN4pQs8WcY3jFd6GhA0uZt3f'
export const DEMO_LINK = 'https://acme.app/join/7f3K-q9Lm-2xVb?ref=team&role=editor'
export const DEMO_CODE = `npm install copy-light
import { CopyLight } from 'copy-light'
<CopyLight label="Invite link" value={url} />`

export function LiveDemo() {
  return (
    <div className="clp-demo">
      <div className="clp-card">
        <header className="clp-head">
          <p className="clp-eyebrow">Developers · API</p>
          <h2 className="clp-title">Connect your app</h2>
        </header>
        <div className="clp-list">
          <div className="clp-row">
            <span className="clp-label">Secret key</span>
            <CopyLight label="Secret key" value={DEMO_KEY} display={maskValue(DEMO_KEY, { start: 10 })} />
          </div>
          <div className="clp-row">
            <span className="clp-label">Invite link</span>
            <CopyLight label="Invite link" value={DEMO_LINK} />
          </div>
          <div className="clp-row">
            <span className="clp-label">Install</span>
            <CopyLight label="Install" value={DEMO_CODE} lineNumbers />
          </div>
        </div>
      </div>
      <p className="clp-hint">Copies for real. Paste somewhere to check.</p>
    </div>
  )
}
