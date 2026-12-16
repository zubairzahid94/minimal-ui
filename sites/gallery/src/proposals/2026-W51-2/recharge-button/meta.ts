import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Recharge button',
  order: 2,
  pitch:
    'A button with a cooldown that you can see refill. After "Resend code" is pressed it empties and light charges back into it from the left over the wait, with a mono readout ("Resend in 0:12") that stays put; at full charge a flare runs across and the button wakes up. Press it early and the charge flickers and it says how long is left, instead of a silent disabled state. Each resend lengthens the next wait, the way real rate limits do, and the readout says so ("next wait 16s"). It ships wherever a server says "not yet": resend a verification code or magic link, retry after a 429, re-run a rate-limited export, request another password reset. The countdown buttons on shadcn.io and 21st.dev only swap the label for a number; none shows the wait filling, or answers an early press.',
}
