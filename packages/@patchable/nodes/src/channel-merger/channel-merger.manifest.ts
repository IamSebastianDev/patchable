import type { NodeManifest } from '@patchable/spec';

/**
 * Builds a stereo signal from two mono ones. Web Audio numbers these inputs; the
 * names are ours.
 */
export const channelMerger = {
  type: 'channelMerger',
  draw: 5,
  inputs: {
    left: { type: 'sig' },
    right: { type: 'sig' },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
