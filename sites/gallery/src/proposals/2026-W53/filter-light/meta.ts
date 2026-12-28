import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Filter light',
  order: 3,
  pitch:
    'A filter chip that holds the rows it hides. Turn on "Hide resolved" and each matching row folds into a bead of light that flies into the chip, which glows and keeps the count; turn it off and the beads fly back out into the exact slots they came from. Two chips that match the same row hand it over, so you see which filter is holding what. The list is filtered for real, by tap, mouse or keyboard. It ships wherever a list is narrowed by toggles: issue trackers (hide resolved, hide bots), log viewers (hide debug), inboxes (hide read), order and admin tables, e-commerce facets. Kit filter chips (21st.dev Filter Toolbar, Chip Group, Keyframery) animate the chip itself and update a count; the rows just vanish, so nobody can tell what a filter removed without turning it off again to compare.',
}
