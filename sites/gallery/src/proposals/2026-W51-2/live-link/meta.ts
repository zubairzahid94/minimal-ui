import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Live link',
  order: 1,
  pitch:
    'The "Live" pill in a realtime app, made to tell the truth about the connection. While connected, its lamp pulses and a light runs along the pill each time a message actually arrives, so a quiet but healthy link and a dead one no longer look the same; the readout shows round-trip latency. When the socket drops, the lamp turns amber and an arc around it fills over the backoff delay before each retry ("Retrying in 4s · attempt 3"), tap to retry now. Offline, every edit you make drops a dot into the pill as a queued change, and when the link comes back the dots flush out and the pill flashes green: "Back online · synced 3". It sits in the header of anything realtime: a collaborative doc or whiteboard, a chat or support inbox, a live dashboard, a trading screen. LiveKit and Stream ship connection state as plain text, the kits have a static status dot at most, and nothing in Libraries.dev covers connectivity.',
}
