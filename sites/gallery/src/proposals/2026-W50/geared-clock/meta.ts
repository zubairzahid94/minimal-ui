import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Geared clock time picker',
  order: 2,
  pitch:
    'A time picker that works like setting a real watch: there is one gear train, so turning the minute hand drags the hour hand along at a twelfth of its speed. Wind the minute hand past twelve and the hour ticks over; keep winding past midnight and the day and night disc under the dial turns from moon to sun, which is how AM and PM are set without a separate toggle. Grab the short hand to move hours quickly (the minute hand races round to keep up), tap any mark to send the hands there, and the readout stays digital and exact. It belongs wherever a time is picked: event and meeting creation in a calendar, alarms and reminders, delivery or pickup slots, scheduled sends. Existing clock pickers (Material, react-times) make you choose the hour, then switch modes to choose minutes; this one keeps both hands live and coupled, so the motion of the hour hand is the feedback that the hour changed.',
}
