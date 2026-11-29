import type { NodeFactory } from '../instance/node-instance.factory.js';
import { startNode } from '../instance/start-node.factory.js';
import { pinken } from './pinken.js';

/** How much noise is made before it comes round again: too long to hear it do so. */
const SECONDS = 2;

const white = (length: number) => Float32Array.from({ length }, () => Math.random() * 2 - 1);

export const createNoise: NodeFactory = (context) => {
  const length = SECONDS * context.sampleRate;

  const looped = (samples: Float32Array<ArrayBuffer>) => {
    const buffer = new AudioBuffer({ length, sampleRate: context.sampleRate });
    buffer.copyToChannel(samples, 0);

    return new AudioBufferSourceNode(context, { buffer, loop: true });
  };

  // Each from dice of its own, so that blending the two does not comb them.
  const out = looped(white(length));
  const pink = looped(pinken(white(length)));
  const stops = [out, pink].map(startNode);

  return { inputs: {}, outputs: { out, pink }, dispose: () => stops.forEach((stop) => stop()) };
};
