import type { DemoStep } from './useDemoRun'

export const AGENT_STEPS: DemoStep[] = [
  { id: 'brief', label: 'Read the brief', ms: 1300, detail: (t) => `Parsing ${Math.min(3, 1 + Math.floor(t * 3))} of 3 attachments` },
  { id: 'search', label: 'Search the web', ms: 2400, detail: (t) => `${Math.min(12, 1 + Math.floor(t * 12))} of 12 sources found` },
  {
    id: 'pricing',
    label: 'Compare pricing',
    ms: 2000,
    detail: (t) => `Reading ${Math.min(5, 1 + Math.floor(t * 5))} of 5 pricing pages`,
  },
  {
    id: 'draft',
    label: 'Draft the summary',
    ms: 2600,
    detail: (t) => `${Math.round(t * 420)} words written`,
    error: 'Source timed out after 3 retries',
  },
  { id: 'cite', label: 'Check citations', ms: 1500, detail: (t) => `Verified ${Math.min(9, Math.floor(t * 9))} of 9 links` },
]

export const DEPLOY_STEPS: DemoStep[] = [
  { id: 'install', label: 'Install dependencies', ms: 1200, detail: (t) => `${Math.round(t * 214)} of 214 packages` },
  { id: 'build', label: 'Build', ms: 2200, detail: (t) => `${Math.round(t * 38)} of 38 routes` },
  { id: 'test', label: 'Run tests', ms: 1800, detail: (t) => `${Math.round(t * 126)} of 126 passed`, error: '1 test failed: checkout total' },
  { id: 'upload', label: 'Upload assets', ms: 1100, detail: (t) => `${(t * 4.2).toFixed(1)} of 4.2 MB` },
  { id: 'live', label: 'Go live', ms: 800, detail: () => 'Switching traffic' },
]
