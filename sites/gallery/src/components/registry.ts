import type { ComponentType } from 'react'

export interface ComponentEntry {
  /** Route segment, also the npm package name. */
  slug: string
  /** Display name for the index page. */
  name: string
  /** One sentence: what it is and when to reach for it. */
  description: string
  /** Lazy page module, so each component's page and package load on demand. */
  load: () => Promise<{ default: ComponentType }>
}

// Newest first. build-component appends an entry here for every shipped package.
export const COMPONENTS: ComponentEntry[] = [
  {
    slug: 'guide-light',
    name: 'Guide light',
    description: 'A form whose Submit points at what is missing. A spark runs up a rail to the first field that fails and puts you in it.',
    load: () => import('./guide-light'),
  },
  {
    slug: 'copy-light',
    name: 'Copy light',
    description: 'A copy button that shows exactly what it copied. A beam reads the value, hidden tail and masked middle included.',
    load: () => import('./copy-light'),
  },
  {
    slug: 'sync-switch',
    name: 'Sync switch',
    description: 'A switch that shows its save request. Light runs behind the thumb until the server confirms or the change rolls back.',
    load: () => import('./sync-switch'),
  },
  {
    slug: 'run-rail',
    name: 'Run rail',
    description: 'A step list for agent runs, deploys and imports. Light flows from step to step as each one finishes.',
    load: () => import('./run-rail'),
  },
  {
    slug: 'limit-glow',
    name: 'Limit glow',
    description: 'A text field whose border is the length meter. The text past the limit spills out of the field.',
    load: () => import('./limit-glow'),
  },
  {
    slug: 'hold-to-confirm',
    name: 'Hold to confirm',
    description: 'A press-and-hold button for destructive actions. Hard to trigger by accident.',
    load: () => import('./hold-to-confirm'),
  },
]
