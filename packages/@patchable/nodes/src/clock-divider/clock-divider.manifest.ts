import type { NodeManifest } from '@patchable/spec';

/** Slower clocks from a clock: `div2` lets every second pulse through, `div3` every
 * third, and so on, starting with the first. `reset` starts the count again. */
export const clockDivider = {
  type: 'clockDivider',
  draw: 10,
  inputs: {
    clock: { type: 'sig', gate: true },
    reset: { type: 'sig', gate: true },
  },
  outputs: {
    div2: { type: 'sig', gate: true },
    div3: { type: 'sig', gate: true },
    div4: { type: 'sig', gate: true },
    div8: { type: 'sig', gate: true },
  },
} as const satisfies NodeManifest;
