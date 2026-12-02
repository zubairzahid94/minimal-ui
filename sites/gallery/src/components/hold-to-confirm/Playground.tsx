import { useState } from 'react'
import { HoldButton } from 'hold-to-confirm'
import { CodeBlock } from '../../shared/CodeBlock'
import { PowerIcon } from './PowerIcon'

type Variant = 'fill' | 'ring'
type Duration = 1000 | 1500 | 2000

const VARIANTS: Variant[] = ['fill', 'ring']
const DURATIONS: Duration[] = [1000, 1500, 2000]

export function Playground() {
  const [variant, setVariant] = useState<Variant>('fill')
  const [duration, setDuration] = useState<Duration>(1500)
  const [runId, setRunId] = useState(0)

  // What actually renders in the preview vs. what the code sample shows as
  // text for it: same content, but the ring variant's real children is a
  // component (<PowerIcon />), not a string, so the code sample spells that
  // out literally rather than trying to render the icon as plain text.
  const previewChildren = variant === 'ring' ? <PowerIcon /> : 'Hold to delete'
  const childrenCodeText = variant === 'ring' ? '<PowerIcon />' : 'Hold to delete'
  const confirmedText = variant === 'ring' ? '✓' : '✓ Deleted.'

  const code = `<HoldButton${variant === 'ring' ? ' variant="ring"' : ''} duration={${duration}} confirmedChildren="${confirmedText}">
  ${childrenCodeText}
</HoldButton>`

  return (
    <div className="section">
      <h2 className="label">Playground</h2>

      <div className="play-row">
        <span className="key">variant</span>
        <div className="toggle" role="group" aria-label="variant">
          {VARIANTS.map((v) => (
            <button
              key={v}
              type="button"
              className={v === variant ? 'active' : ''}
              aria-pressed={v === variant}
              onClick={() => setVariant(v)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="play-row">
        <span className="key">duration</span>
        <div className="toggle" role="group" aria-label="duration">
          {DURATIONS.map((d) => (
            <button
              key={d}
              type="button"
              className={d === duration ? 'active' : ''}
              aria-pressed={d === duration}
              onClick={() => setDuration(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="play-preview">
        {/* key forces a fresh HoldButton instance whenever variant/duration/
            runId change, so a previously-confirmed hold never leaves the
            preview stuck disabled, whether after switching settings or after
            a short delay post-confirm so you can try the same settings again
            without touching a toggle. */}
        <HoldButton
          key={`${variant}-${duration}-${runId}`}
          className={variant === 'ring' ? 'ring-btn' : 'hold-btn'}
          variant={variant}
          color="var(--accent-lifted)"
          duration={duration}
          onConfirm={() => setTimeout(() => setRunId((n) => n + 1), 1800)}
          confirmedChildren={confirmedText}
          aria-label={variant === 'ring' ? 'Hold to power off' : undefined}
        >
          {previewChildren}
        </HoldButton>
      </div>

      <CodeBlock code={code}>
        {'<'}
        <span className="tag">HoldButton</span>
        {variant === 'ring' ? ' variant="ring"' : ''}
        {` duration={${duration}} confirmedChildren=`}
        <span className="accent">{`"${confirmedText}"`}</span>
        {'>'}
        {'\n  '}
        {variant === 'ring' ? <span className="tag">{childrenCodeText}</span> : childrenCodeText}
        {'\n'}
        {'</'}
        <span className="tag">HoldButton</span>
        {'>'}
      </CodeBlock>
    </div>
  )
}
