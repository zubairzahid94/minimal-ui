import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Guide light',
  order: 1,
  pitch:
    'A form whose Submit button points at what is missing. Press Submit on an incomplete form and a spark leaves the button, runs up a hairline rail beside the fields and stops at the first field that needs you: its node lights amber, the reason appears under it and focus lands in it. Fix it, press again, and the light goes to the next one; when everything passes, the light runs down through every node into the button and it latches. Optional fields never catch the light, and the button carries a mono count of what is left. It wraps the forms every product already has: sign-up, checkout, onboarding, a long settings page on a phone where the broken field is off screen. Libraries like formik-error-focus jump focus with no visual link, kits shake the field or tint it red, and Libraries.dev reads frustration with a model; nothing draws the path from the button you pressed to the field that stopped it.',
}
