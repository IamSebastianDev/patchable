import type { NodeManifest } from '@patchable/spec';

/** The way out to the speakers: the destination of the audio context. */
export const destination = {
  type: 'destination',
  draw: 15,
  inputs: { in: { type: 'sig' } },
  outputs: {},
} as const satisfies NodeManifest;
