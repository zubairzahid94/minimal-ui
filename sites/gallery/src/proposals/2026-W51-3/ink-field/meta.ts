import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Ink field',
  order: 2,
  pitch:
    'A signature input that writes like a pen. The stroke thins when you move fast and swells when you slow down, smoothed from every touch or pointer sample (pen pressure when there is one), so a fingertip signature on a phone looks like ink, not a 2px polyline. Undo removes the last stroke, Clear starts over, and "Type instead" sets the name in a script face for anyone who cannot draw, which is also the keyboard path. The form gets a real PNG and the stroke data, and Continue says "Sign to continue" until there is ink. It is the one control every delivery handoff, rental agreement, consent form, invoice approval and e-sign flow needs. shadcn/ui, Origin UI and Magic UI ship none; the common library (signature_pad) draws fixed-width or jittery lines and has no typed alternative or accessible path.',
}
