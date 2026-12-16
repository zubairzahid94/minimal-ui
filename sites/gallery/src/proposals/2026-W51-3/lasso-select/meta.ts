import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Lasso select',
  order: 3,
  pitch:
    'Select many things at once, the way a desktop does it, and on a phone too. With a mouse, drag across a grid and a selection box sweeps the tiles it touches; with touch, press and hold a tile until it lifts, then slide your finger to paint a selection, while the grid scrolls when you reach its edge. Tap toggles once you are selecting, Shift extends a range, Escape clears. A bar counts the selection and its actions are real: Delete removes the tiles with an Undo, Clear deselects. Keyboard users get Space to toggle, Shift with arrows to extend and Ctrl or Cmd+A. It belongs in any grid people manage in bulk: a photo library or media manager, file browser, product images in a shop admin, a kanban board, an inbox. shadcn/ui, Origin UI and Magic UI ship no multi-select for grids, and the drag-select libraries (react-ds, use-selectify) are mouse-first with no touch hold or keyboard path.',
}
