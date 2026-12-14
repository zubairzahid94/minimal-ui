import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Change light',
  order: 3,
  pitch:
    'Unsaved edits you can see and count. Edit a field and its gutter lights, like the modified mark in a code editor, and a spark of that light drops into the Save button, which has one socket per field. The button is the charge you are about to commit: lit sockets are the fields that changed, in the order they sit on the page. Change a field back and its spark flies home. Save and the sockets flash and the gutters go out top to bottom; Discard sends every spark back to its field as the values revert. A per-field Revert sits by each lit label, and Cmd or Ctrl+S saves. It wraps the form an app already has, anywhere edits wait for an explicit save: profile and workspace settings, a product or listing editor in a CMS or shop admin, a billing details form, a config page for an integration. The floating "unsaved changes" bars on 21st.dev only say that something changed; none show which fields, and Libraries.dev and the big kits have nothing for dirty state.',
}
