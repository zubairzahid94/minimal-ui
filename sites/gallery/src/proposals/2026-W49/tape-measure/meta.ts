import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Tape measure',
  order: 3,
  pitch:
    'A numeric input built as a retractable tape measure. The tab on the end of the blade is the value: drag it out, flick it and the tape runs on until friction stops it and it settles onto the nearest whole unit, push past either end and it pulls back elastically. The spool in the case turns as the tape pays out, and the readout shows centimeters and inches. It fits anywhere a bounded measurement is entered: dimension fields in design and CAD tools, height and size in onboarding, crop and canvas sizes. Ruler pickers exist (a flat ruler scrolling under a hairline, mostly React Native); this one extends out of its case, so the length you see is the value you set.',
}
