import { useState } from 'react'
import { HoldButton } from 'hold-to-confirm'
import { CodeBlock } from './CodeBlock'

type Variant = 'fill' | 'ring'
type Duration = 1000 | 1500 | 2000

const VARIANTS: Variant[] = ['fill', 'ring']
const DURATIONS: Duration[] = [1000, 1500, 2000]

export function Playground() {
  const [variant, setVariant] = useState<Variant>('fill')
  const [duration, setDuration] = useState<Duration>(1500)

  const code = `<HoldButton${variant === 'ring' ? ' variant="ring"' : ''} duration={${duration}}>
  Hold to delete
</HoldButton>`

  return (
    <div className="section">
      <div className="label">Playground</div>

      <div className="play-row">
        <span className="key">variant</span>
        <div className="toggle">
          {VARIANTS.map((v) => (
            <button
              key={v}
              type="button"
              className={v === variant ? 'active' : ''}
              onClick={() => setVariant(v)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="play-row">
        <span className="key">duration</span>
        <div className="toggle">
          {DURATIONS.map((d) => (
            <button
              key={d}
              type="button"
              className={d === duration ? 'active' : ''}
              onClick={() => setDuration(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="play-preview">
        {/* key forces a fresh HoldButton instance whenever variant/duration
            change, so a previously-confirmed hold never leaves the preview
            stuck disabled after switching settings. */}
        <HoldButton
          key={`${variant}-${duration}`}
          className={variant === 'ring' ? 'ring-btn' : 'hold-btn'}
          variant={variant}
          color={variant === 'ring' ? 'var(--accent-lifted)' : 'var(--accent)'}
          duration={duration}
          onConfirm={() => {}}
          aria-label={variant === 'ring' ? 'Hold to delete' : undefined}
        >
          {variant === 'ring' ? '⏻' : 'Hold to delete'}
        </HoldButton>
      </div>

      <CodeBlock code={code}>
        {'<'}
        <span className="tag">HoldButton</span>
        {variant === 'ring' ? ' variant="ring"' : ''}
        {` duration={${duration}}>`}
        {'\n  Hold to delete\n'}
        {'</'}
        <span className="tag">HoldButton</span>
        {'>'}
      </CodeBlock>
    </div>
  )
}
