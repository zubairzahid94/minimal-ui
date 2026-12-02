import type { ComponentType } from 'react'

/**
 * Weekly proposal prototypes, auto-discovered. Layout:
 *
 *   src/proposals/<YYYY>-W<ww>/<slug>/meta.ts    export const meta: ProposalMeta
 *   src/proposals/<YYYY>-W<ww>/<slug>/index.tsx  export default function Prototype()
 *
 * Adding a folder adds the routes /proposals/<week> and
 * /proposals/<week>/<slug>; no other file changes. These are throwaway:
 * build-component deletes the week's folder once a pick ships.
 */
export interface ProposalMeta {
  /** Display name, e.g. "Prism color picker". */
  name: string
  /** One paragraph: what it is, where it is used, why it is not a clone. */
  pitch: string
  /** Position on the week's comparison page, starting at 1. */
  order: number
}

export interface Proposal extends ProposalMeta {
  week: string
  slug: string
  load: () => Promise<{ default: ComponentType }>
}

const metas = import.meta.glob<ProposalMeta>('./*/*/meta.ts', { eager: true, import: 'meta' })
const pages = import.meta.glob<{ default: ComponentType }>('./*/*/index.tsx')

export const PROPOSALS: Proposal[] = Object.entries(metas)
  .map(([path, meta]) => {
    const [, week, slug] = path.split('/')
    const load = pages[`./${week}/${slug}/index.tsx`] as Proposal['load'] | undefined
    return load ? { ...meta, week, slug, load } : null
  })
  .filter((p): p is Proposal => p !== null)
  .sort((a, b) => b.week.localeCompare(a.week) || a.order - b.order)

export const PROPOSAL_WEEKS = [...new Set(PROPOSALS.map((p) => p.week))]
