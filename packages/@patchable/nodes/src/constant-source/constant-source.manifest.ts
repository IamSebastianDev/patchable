import type { NodeManifest } from '@patchable/spec';

export const constantSource = {
  type: 'constantSource',
  draw: 1,
  inputs: { offset: { type: 'param', default: 1 } },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
