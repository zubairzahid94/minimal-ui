import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Sync slider',
  order: 2,
  pitch:
    'A settings slider that shows its save, the sibling of Sync switch. The lit part of the track is what the server has; while you drag, the span between the saved value and your finger is hatched glass, so "changed but not saved" is something you can see. Let go and light pours from the saved edge toward the thumb while the request is out, and only the server’s answer closes the gap and latches it with a bloom. If the server refuses (try a spend limit above the plan’s $500 cap), the light drains back, the thumb returns to the saved value, and a mono readout says why. It ships wherever a slider writes to a server: spend and rate limits in a billing page, session timeout in admin settings, a thermostat or speaker volume in a device app, an AI temperature in a model config. Kit sliders (shadcn, Origin UI, Gooey’s stretching thumb) draw only the value; none separates the value you are holding from the value that is saved, or shows the write and its rollback.',
}
