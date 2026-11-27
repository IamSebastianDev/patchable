import type { ManifestRegistry } from '@patchable/spec';
import { biquadFilter, constantSource, delay, gain, oscillator } from './native.js';

export {
  biquadFilter,
  constantSource,
  delay,
  gain,
  MAX_DELAY_SECONDS,
  oscillator,
} from './native.js';

export type NodeType = 'oscillator' | 'biquadFilter' | 'gain' | 'constantSource' | 'delay';

/** Every node type this package implements, keyed by type. */
export const manifests = {
  oscillator,
  biquadFilter,
  gain,
  constantSource,
  delay,
} as const satisfies Record<NodeType, ManifestRegistry[string]>;
