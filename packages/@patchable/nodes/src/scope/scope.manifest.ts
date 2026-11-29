import type { NodeManifest } from '@patchable/spec';

/**
 * Watches two signals, for a display to draw. A sweep takes `time` seconds, and
 * starts as `a` rises through `trigger`, so that a repeating wave stands still;
 * where it never does, sweeps start by themselves. `b` is taken along with `a`.
 * `trace` carries no sound: wire it to a display.
 */
export const scope = {
  type: 'scope',
  draw: 20,
  inputs: {
    a: { type: 'sig' },
    b: { type: 'sig' },
    time: { type: 'value', cv: true, default: 0.02, min: 0.001, max: 10 },
    trigger: { type: 'value', cv: true, default: 0, min: -1, max: 1 },
  },
  outputs: { trace: { type: 'view' } },
} as const satisfies NodeManifest;
