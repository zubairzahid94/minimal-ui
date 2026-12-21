import { CopyLight } from 'copy-light'

// Two-factor recovery codes on a light account page: one block, eight lines.
const CODES = ['4F7Q-9K2M', 'X8RT-2LPA', 'M3VN-7QWE', 'B6HD-1ZSC', 'K9PL-4TRU', 'Q2WJ-8NXF', 'H5GY-3CVB', 'T7ZA-6MKD']

export function InContextExample() {
  return (
    <div className="clp-light">
      <div className="clp-light-head">
        <b>Recovery codes</b>
        <span>Each code works once</span>
      </div>
      <p className="clp-light-copy">Store these somewhere safe. They are the only way in if you lose your phone.</p>
      <CopyLight label="Recovery codes" value={CODES.join('\n')} theme="light" hue={250} lineNumbers />
    </div>
  )
}
