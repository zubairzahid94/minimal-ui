import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Rewind',
  order: 1,
  pitch:
    'A text field you can drag back through time. It quietly keeps a version every few words while you type, and a scrubber under the field rewinds it: the text recomposes as you drag, words you later deleted fade back in and words you added fade out, with a readout ("Version 14 of 31 · 2m ago · 12 words fewer"). Let go and restore that version, or snap back to now. Arrow keys step version by version. It is a real field, not a demo: type, delete, paste, then rewind your own edits. It drops into anything where people write and change their mind: a post or listing description in a CMS, a prompt box in an AI tool, notes and comments, a support reply. Version history today is a list of timestamps you click one by one (Google Docs, Notion); tldraw shows a scrubber for canvases only, and nothing in shadcn/ui, Origin UI, Magic UI or Libraries.dev rewinds a text field.',
}
