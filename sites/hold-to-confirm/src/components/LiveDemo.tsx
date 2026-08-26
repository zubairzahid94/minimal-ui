import { HoldButton } from 'hold-to-confirm'

export function LiveDemo() {
  return (
    <div className="demo-row">
      <HoldButton className="hold-btn" color="var(--accent)" onConfirm={() => {}}>
        Hold to delete
      </HoldButton>
      <HoldButton
        className="ring-btn"
        variant="ring"
        color="var(--accent-lifted)"
        onConfirm={() => {}}
        aria-label="Hold to power off"
      >
        ⏻
      </HoldButton>
      <span className="demo-caption">try holding either one</span>
    </div>
  )
}
