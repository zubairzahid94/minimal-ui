import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Sync switch',
  order: 1,
  pitch:
    'A settings switch that shows its save request. The thumb flips the moment you tap (optimistic), then light runs along the track behind it while the request is in flight; when the server confirms, the light catches the thumb and latches with a small bloom. If the save fails, the light drains back and the thumb springs home with a red flash, so the rollback is something you see rather than a value that silently changes under your finger. A mono readout beside the label says "Saving 0.6s", "Saved in 412ms" or "Couldn’t save, turned back off" with a Retry. It ships wherever a toggle writes to a server: notification and privacy settings, feature flags in an admin panel, a "Published" switch in a CMS, per-integration toggles in a dashboard. Kit switches (shadcn, Origin UI, Magic UI) animate only the thumb and have no pending or failed state; React’s useOptimistic gives the state but no UI for it, and Libraries.dev covers waits on inputs and agents, never a control’s own round trip.',
}
