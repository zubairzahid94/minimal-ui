// A pretend server for the demos: a save that takes `ms` and fails on demand.
export function fakeSave(ms: number, fail: boolean) {
  return new Promise<void>((resolve, reject) => {
    setTimeout(() => (fail ? reject(new Error('Network error')) : resolve()), ms + Math.random() * 200)
  })
}

export function readout(phase: string | undefined, duration?: number) {
  if (phase === 'pending') return 'Saving'
  if (phase === 'saved') return `Saved in ${Math.round(duration ?? 0)}ms`
  if (phase === 'failed') return 'Couldn’t save · reverted'
  return ''
}
