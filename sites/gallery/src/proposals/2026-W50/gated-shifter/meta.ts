import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Gated shifter',
  order: 3,
  pitch:
    'A segmented control for ordered settings where the last step is a risk, built as a gear lever in a gated slot. The safe positions sit in a straight line and the lever clicks between them, but the slot doglegs before the risky one: drag straight down and the lever stops at the corner, so reaching it takes a deliberate sideways push, the way reverse is guarded in a car. Release anywhere and the lever springs into the nearest notch along the slot. Tapping a label sends the lever through the slot to it, and on the keyboard the gate takes Shift plus the arrow. It fits the settings products already guard with a confirm dialog: document or repository visibility (Private, Team, Link, Public), deploy targets (Preview, Staging, Production), permission levels, data retention. Segmented controls in Mantine, Chakra and shadcn are flat rows of equal buttons; none puts the guard in the geometry of the control.',
}
