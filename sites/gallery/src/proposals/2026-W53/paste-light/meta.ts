import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Paste light',
  order: 2,
  pitch:
    'A text field that shows what it cleaned out of a paste. Paste a license key, a promo code or an email copied from a chat or a PDF, and the paste drops in as a strip of light above the field: the characters that belong pour down into it, while the ones that would have broken it (a trailing space, a zero-width space from Slack, a non-breaking space, curly quotes, the part past the length limit) light up amber, labelled, and fall away. A mono receipt stays under the field ("removed 2 spaces, 1 zero-width") with an Undo that puts the raw paste back. It cleans for real on the paste event, by keyboard or the touch paste menu. It ships wherever people paste a value someone else gave them: license and activation keys, promo and gift codes, 2FA backup codes, IBANs and account numbers, the email field on sign-in. Clean-paste hooks (react-clean-paste and others) strip silently; no kit shows what was stripped, so people still wonder whether the field ate part of their code.',
}
