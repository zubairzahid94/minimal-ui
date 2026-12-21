import { useState } from 'react'
import { GuideField, GuideLight, GuideSubmit } from 'guide-light'

// A light checkout card. The card number and expiry use the app's own checks
// through the `error` prop; the email uses native validity.
function cardError(v: string) {
  const digits = v.replace(/\s+/g, '')
  if (digits === '') return 'Enter your card number.'
  if (!/^\d{16}$/.test(digits)) return 'Card numbers have 16 digits.'
  return null
}

function expiryError(v: string) {
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(v.trim())
  if (!m) return 'Use MM / YY.'
  const month = Number(m[1])
  if (month < 1 || month > 12) return 'The month is 01 to 12.'
  const now = new Date()
  const year = 2000 + Number(m[2])
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) return 'This card has expired.'
  return null
}

const groupCard = (v: string) =>
  v
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ')

export function InContextExample() {
  const [card, setCard] = useState('')
  const [expiry, setExpiry] = useState('')
  const [paid, setPaid] = useState(false)

  return (
    <div className="glp-light">
      <div className="glp-light-head">
        <b>Checkout</b>
        <span>Pro plan · $48.00 / month</span>
      </div>
      <GuideLight
        theme="light"
        hue={155}
        className="glp-light-form"
        onValidSubmit={(e) => {
          e.preventDefault()
          setPaid(true)
        }}
        onInput={() => setPaid(false)}
      >
        <GuideField>
          <label className="glp-light-label" htmlFor="glp-pay-email">
            Email for the receipt
          </label>
          <input
            className="glp-light-input"
            id="glp-pay-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
          />
        </GuideField>
        <GuideField error={cardError(card)} required>
          <label className="glp-light-label" htmlFor="glp-pay-card">
            Card number
          </label>
          <input
            className="glp-light-input glp-mono"
            id="glp-pay-card"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="1234 1234 1234 1234"
            value={card}
            onChange={(e) => setCard(groupCard(e.target.value))}
          />
        </GuideField>
        <GuideField error={expiryError(expiry)} required>
          <label className="glp-light-label" htmlFor="glp-pay-exp">
            Expiry
          </label>
          <input
            className="glp-light-input glp-mono"
            id="glp-pay-exp"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM / YY"
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
          />
        </GuideField>
        <GuideSubmit className="glp-light-submit">{paid ? 'Paid' : 'Pay $48.00'}</GuideSubmit>
      </GuideLight>
    </div>
  )
}
