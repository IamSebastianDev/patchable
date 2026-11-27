import type { NodeType } from '../manifests/index.js';
import type { NodeFactory } from './instance.js';
import {
  createBiquadFilter,
  createConstantSource,
  createDelay,
  createGain,
  createOscillator,
} from './native.js';

export type { InputBinding, NodeFactory, NodeInstance, Params } from './instance.js';

/** One factory per manifest, keyed by node type. */
export const factories: Readonly<Record<NodeType, NodeFactory>> = {
  oscillator: createOscillator,
  biquadFilter: createBiquadFilter,
  gain: createGain,
  constantSource: createConstantSource,
  delay: createDelay,
};
