import type { NodeManifest } from '@patchable/spec';

/**
 * Draws the sound wired to it for a display, with a mark wherever something is
 * reading it. A live sound runs from the oldest at the left to the newest.
 */
export const waveform = {
  type: 'waveform',
  draw: 3,
  inputs: { sound: { type: 'sound' } },
  outputs: { view: { type: 'view' } },
} as const satisfies NodeManifest;
