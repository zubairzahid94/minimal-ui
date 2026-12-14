import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Afterglow',
  order: 2,
  pitch:
    'Live data that remembers what just changed. When a value in a table or list updates, it flashes white-hot and then cools like phosphor on an old screen: green when it got better, amber when it got worse, blue when it is neutral, fading over a set afterglow (8 seconds by default). Because the cooling runs on a real clock, brightness is age: glance at a dashboard and the brightest cell changed last, the dim ones a few seconds ago, and the order of a burst of updates is readable at once. Tap a row for the instrument readout ("p95 182 → 214ms · 2.4s ago"). It wraps the cells an app already renders, wherever data moves while you watch: a service health dashboard, an order or ticket queue, prices and balances in a trading or finance view, a leaderboard, a CI matrix. Grids like AG Grid flash a changed cell for a fixed moment and forget it; nothing in Magic UI, Aceternity, React Bits or Libraries.dev shows recency at all.',
}
