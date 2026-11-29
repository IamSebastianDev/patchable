import type { NodeManifest } from '@patchable/spec';

/**
 * Triggers by chance or by time. `density` gives none in the middle: above it
 * they come at random, below it evenly, and more of them the further out. `span`
 * is what they are counted against, from a hundredth of a second to a second as
 * the size of a grain is: at full density some two dozen fall within it.
 */
export const scatter = {
  type: 'scatter',
  draw: 2,
  inputs: {
    densityCv: { type: 'sig' },
    spanCv: { type: 'sig' },
    density: { type: 'value', cv: true, default: 0.5, min: -1, max: 1 },
    span: { type: 'value', cv: true, default: 0.5, min: 0, max: 1 },
  },
  outputs: { out: { type: 'sig', gate: true } },
} as const satisfies NodeManifest;
