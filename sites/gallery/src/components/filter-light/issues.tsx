import type { FilterLightFilter } from 'filter-light'

export interface Issue {
  id: number
  key: string
  title: string
  resolved: boolean
  bot: boolean
  dup: boolean
}

export const ISSUES: Issue[] = [
  { id: 1, key: 'MIN-212', title: 'Checkout button jumps on iOS', resolved: false, bot: false, dup: false },
  { id: 2, key: 'MIN-209', title: 'Bump vite to 6.1', resolved: false, bot: true, dup: false },
  { id: 3, key: 'MIN-207', title: 'Date picker skips March 31', resolved: true, bot: false, dup: false },
  { id: 4, key: 'MIN-206', title: 'Avatar upload fails over 4 MB', resolved: false, bot: false, dup: false },
  { id: 5, key: 'MIN-204', title: 'Checkout button moves on Safari', resolved: false, bot: false, dup: true },
  { id: 6, key: 'MIN-201', title: 'Weekly dependency report', resolved: true, bot: true, dup: false },
  { id: 7, key: 'MIN-198', title: 'Dark mode flashes on load', resolved: true, bot: false, dup: false },
  { id: 8, key: 'MIN-197', title: 'Search ignores accents', resolved: false, bot: false, dup: false },
  { id: 9, key: 'MIN-195', title: 'Bump react to 19.1', resolved: false, bot: true, dup: false },
  { id: 10, key: 'MIN-190', title: 'Invite link expires too soon', resolved: true, bot: false, dup: false },
  { id: 11, key: 'MIN-188', title: 'Dark mode flash after login', resolved: false, bot: false, dup: true },
  { id: 12, key: 'MIN-185', title: 'Export CSV drops last row', resolved: false, bot: false, dup: false },
]

export const ISSUE_FILTERS: FilterLightFilter<Issue>[] = [
  { id: 'resolved', label: 'Hide resolved', match: (i) => i.resolved },
  { id: 'bots', label: 'Hide bots', match: (i) => i.bot },
  { id: 'dups', label: 'Hide duplicates', match: (i) => i.dup },
]

export function IssueRow({ issue }: { issue: Issue }) {
  return (
    <div className="flp-issue">
      <span className="flp-state" data-resolved={issue.resolved || undefined} aria-hidden="true" />
      <span className="flp-sr">{issue.resolved ? 'Resolved: ' : 'Open: '}</span>
      <span className="flp-key">{issue.key}</span>
      <span className="flp-name">{issue.title}</span>
      {issue.bot && <span className="flp-tag">bot</span>}
      {issue.dup && <span className="flp-tag">dup</span>}
    </div>
  )
}
