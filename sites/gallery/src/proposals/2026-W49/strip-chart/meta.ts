import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Strip-chart recorder',
  order: 2,
  pitch:
    'A live metric chart built as a strip-chart recorder. Grid paper feeds past a pen at a set speed (10, 25 or 50 mm/s), and the pen rides a damped carriage chasing the signal, so the trace has the honest lag of a physical instrument. Pause the feed and the pen keeps moving, scribbling in place; point at the trace to read any moment. It belongs on status pages, server and queue dashboards, and audio or mic level checks. Sparkline libraries redraw a static line on each update; none of the free kits has a recorder where the paper itself is the time axis.',
}
