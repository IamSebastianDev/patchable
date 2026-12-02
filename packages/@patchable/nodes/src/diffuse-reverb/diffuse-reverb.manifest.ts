import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;
const gate = { type: 'sig', gate: true } as const;

/** A stereo diffuse tail, with an optional insert in its recirculation. */
export const diffuseReverb = {
  type: 'diffuseReverb',
  draw: 60,
  inputs: {
    left: signal,
    right: signal,
    insertLeft: signal,
    insertRight: signal,
    auxLeft: signal,
    auxRight: signal,
    freeze: gate,
    clear: gate,
    sizeCv: signal,
    decayCv: signal,
    toneCv: signal,
    size: { type: 'value', default: 1, min: 0.25, max: 4 },
    decay: { type: 'value', default: 8, min: 0.3, max: 60 },
    preDelay: { type: 'value', default: 0.024, min: 0, max: 0.25 },
    diffusion: { type: 'value', default: 0.8, min: 0, max: 1 },
    tone: { type: 'value', default: 6500, min: 500, max: 18000 },
    mode: { type: 'value', default: 2, min: 0, max: 3 },
    insert: { type: 'value', cv: true, default: 0, min: 0, max: 1 },
    aux: { type: 'value', cv: true, default: 0, min: 0, max: 1 },
  },
  outputs: {
    outLeft: signal,
    outRight: signal,
    tapLeft: signal,
    tapRight: signal,
    held: gate,
    clearing: gate,
  },
} as const satisfies NodeManifest;
