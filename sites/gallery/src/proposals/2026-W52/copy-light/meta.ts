import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Copy light',
  order: 3,
  pitch:
    'A copy button that shows exactly what it copied. Press it and a beam of light reads the value from start to end: every character it passes lights up and cools like an afterglow, a truncated link slides under the beam so you see the hidden tail go by, the masked middle of a secret key lights dot by dot so you know the part you cannot see went too, and a code block is scanned line by line. The beam ends in the button, which swaps to a check, and a mono readout says "Copied 45 chars". It copies for real (Clipboard API, with a fallback that selects the text when the browser refuses). It ships wherever products hand people a value to paste elsewhere: API keys and webhook secrets in a developer dashboard, invite and share links, install commands and code blocks in docs, recovery codes. Every kit copy button (Motion, shadcn, 21st.dev) only morphs its icon into a check; none shows the extent of what went to the clipboard, which is the thing people actually doubt.',
}
