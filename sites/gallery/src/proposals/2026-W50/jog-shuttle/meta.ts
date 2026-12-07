import type { ProposalMeta } from '../../registry'

export const meta: ProposalMeta = {
  name: 'Jog-shuttle scrubber',
  order: 1,
  pitch:
    'A timeline scrubber built as the jog-shuttle dial from an editing deck. The inner jog wheel is a flywheel: turn it and the playhead moves one frame per notch, flick it and it coasts frame by frame until friction stops it. The outer shuttle ring is spring-loaded: twist it and the playhead runs at a speed set by how far you twisted (a quarter, half, 1x up to 8x, either direction), let go and the ring springs home, passing back through the slower speeds as it does. It replaces the thin seek bar wherever someone has to find one exact moment: a video trimmer before upload, a podcast or audio editor, a screen-recording or session-replay timeline, CCTV or log playback. The plain scrubbers on npm are seek bars; no React kit ships a jog-shuttle, and J, K, L work as they do in every editor.',
}
