import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Vote button',
  order: 3,
  pitch:
    'An upvote with its count, honest about the round trip. Tap and the count goes up at once (optimistic), while light rises from the base of the button into the arrow for as long as the vote request is out; when the server confirms, the arrow fills and latches with a small bloom. If it fails, the light drains, the count steps back down and the button flashes red with a Retry. Votes from other people arrive too, and only tick the number with a faint pulse, so your vote and theirs never look alike. It goes on anything people rank: posts in a forum or a changelog, feature requests on a roadmap, answers in a Q&A, launches on a directory, comments in a thread. The kits’ like buttons celebrate the tap with a heart burst and never show whether the vote stuck; Libraries.dev has nothing for votes.',
}
