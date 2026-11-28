import type { NodeManifest } from '@patchable/spec';

/** Takes the value of `in` at each rising edge of `trigger`, and holds it until the next. */
export const sampleHold = {
  type: 'sampleHold',
  draw: 10,
  inputs: {
    in: { type: 'sig' },
    trigger: { type: 'sig', gate: true },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
