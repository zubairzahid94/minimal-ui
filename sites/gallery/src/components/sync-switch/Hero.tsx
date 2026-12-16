export function Hero() {
  return (
    <div className="hero">
      <h1 tabIndex={-1}>Sync switch</h1>
      <p>
        A switch that shows its save request. It flips at once, light runs behind the thumb while the change saves, and
        it latches when the server confirms or springs back when the save fails.
      </p>
    </div>
  )
}
