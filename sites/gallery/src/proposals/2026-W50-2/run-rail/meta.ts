import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Run rail',
  order: 1,
  pitch:
    'A step list for long runs, where light flows down a rail from one step to the next. Each step has a lamp: dim while queued, breathing with a turning hairline while it runs, a drawn check when it is done, a red flash where it fails. When a step finishes, the light pours down the rail into the next lamp, so you can tell where the run is from across the room, and the live timer beside each step says how long it took. It wraps the steps you already render, in the places that show a run in progress: an agent run in an AI product (search, read, draft, check), a deploy or CI pipeline, an import or migration, an order on its way. Jakub’s Thinking orbs cover a single waiting state; nothing in his set or in the big kits shows a multi-step run, and Vercel’s AI Elements chain of thought is a plain collapsible list.',
}
