import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Pressure gauge',
  order: 1,
  pitch:
    'A password strength meter built as an analog pressure gauge. Every keystroke moves the target, and the needle swings to it on real spring ballistics: a big jump overshoots and settles, deleting drops it back to its stop pin, and a common password pins it in the weak zone. Monospace readouts show entropy bits, character pool and length. It goes wherever a password is chosen: sign-up forms, change-password settings, API secret generators. Every free kit ships strength as a colored bar; the only needle meter we found is React Native. Here the needle is the feedback, not a skin over the bar.',
}
