import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Reach light',
  order: 1,
  pitch:
    'A bulk action button that shows everything it will hit before it hits it. Select rows in a long list, then press Delete: light spreads out from the button onto every selected row, nearest first, and the rows you cannot see light up as glints on a rail beside the list with a mono count ("3 above, 2 below"), so a stray selection scrolled out of view is caught before it is gone. The first press arms and lights; the second deletes, and the lit rows collapse into the button. Shift-click selects a range and the light sweeps through it. It ships wherever products act on a selection: archive or delete in an inbox, remove members in an admin table, trash in a file manager or photo library. Data-table kits (TanStack examples, shadcn, EUI) show a selected count in a toolbar; none shows the reach of the action across rows that are scrolled away, which is what people actually scroll up and down to check.',
}
