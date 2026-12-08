import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Limit glow',
  order: 2,
  pitch:
    'A text field whose own border is the length meter. As you type, two threads of light run up from the bottom centre of the field and meet at the top when you hit the limit. They are almost invisible for most of the message, then warm through amber to orange as the room runs out. Go over and the light turns red and blooms past the edge, the overflowing characters get a red underglow, and the number left appears. Delete and the light pulls back. It wraps the inputs that have a hard limit: a post or reply composer, an AI prompt box against a context window, an SMS or push notification editor, a bio or meta description field. Counters exist (a ring in the corner, a number that turns red); this one needs no extra element, so the user sees how much room is left without looking away from the text.',
}
