import { createBiquadFilter } from './biquad-filter/biquad-filter.factory.js';
import { createChannelMerger } from './channel-merger/channel-merger.factory.js';
import { createConstantSource } from './constant-source/constant-source.factory.js';
import { createDelay } from './delay/delay.factory.js';
import { createDestination } from './destination/destination.factory.js';
import { createEnvelope } from './envelope/envelope.factory.js';
import { createGain } from './gain/gain.factory.js';
import type { NodeFactory } from './instance/node-instance.factory.js';
import { createLimiter } from './limiter/limiter.factory.js';
import { createNoise } from './noise/noise.factory.js';
import { createOscillator } from './oscillator/oscillator.factory.js';
import type { NodeType } from './registry.manifest.js';
import { createSequencer } from './sequencer/sequencer.factory.js';
import { createSupply } from './supply/supply.factory.js';

/** One factory per manifest. The type makes a missing one a compile error. */
export const factories: Readonly<Record<NodeType, NodeFactory>> = {
  oscillator: createOscillator,
  noise: createNoise,
  limiter: createLimiter,
  biquadFilter: createBiquadFilter,
  gain: createGain,
  envelope: createEnvelope,
  sequencer: createSequencer,
  constantSource: createConstantSource,
  delay: createDelay,
  channelMerger: createChannelMerger,
  destination: createDestination,
  supply: createSupply,
};
