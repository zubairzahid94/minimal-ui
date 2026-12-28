import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Feed light',
  order: 4,
  pitch:
    'A master switch that shows which switches it actually controls. Under "Email notifications" a lit wire runs down to every child setting that follows it. Flip the master and the current runs down the wire, flipping each follower as it passes; a child you set yourself sits on a broken stub and stays put, and a required one (billing, security) is fed from its own source, so the master visibly cannot touch it. Tap a follower and its stub breaks with a spark: it now keeps its own value, with a Follow button to reconnect. It ships wherever settings inherit: notification preferences, workspace defaults versus personal overrides, role permissions, cookie consent with "accept all", feature flags per environment. Kit switch groups (shadcn settings lists, Ark nested checkboxes) set every child or none; none shows which children inherit and which are overridden, so people flip the master and then check each row by hand.',
}
