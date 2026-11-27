import type { NodeManifest } from '@patchable/spec';
import { MAX_DELAY_SECONDS } from './max-delay-seconds.manifest.js';

export const delay = {
  type: 'delay',
  inputs: {
    in: { type: 'sig' },
    delayTime: { type: 'param', default: 0, min: 0, max: MAX_DELAY_SECONDS },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
