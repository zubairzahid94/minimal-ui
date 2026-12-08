import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Secret glass',
  order: 3,
  pitch:
    'A field for secrets that sits under frosted glass. Tap the glass, or press Reveal, and the frost wipes away outward from that point. The countdown to hiding again is the frost itself: it grows back slowly from the edges toward where you tapped, so you can see how long the key stays visible without reading a timer. Copying sends one pass of light across the glass, and the icon swaps to a check. While hidden, the page holds placeholder characters, not the secret, so nothing leaks to screenshots, screen readers or the DOM. It replaces the eye-icon toggle wherever a secret is shown on screen: API keys and webhook secrets in a developer dashboard, a virtual card number in a banking or spend app, recovery codes and passwords in a vault. Kits ship password inputs with an eye toggle; none makes the auto-hide visible.',
}
