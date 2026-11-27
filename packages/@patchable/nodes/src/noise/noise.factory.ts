import type { NodeFactory } from '../instance/node-instance.factory.js';
import { wrapNode } from '../instance/wrap-node.factory.js';

/** How much noise is made before it comes round again: too long to hear it do so. */
const SECONDS = 2;

export const createNoise: NodeFactory = (context) => {
  const length = SECONDS * context.sampleRate;
  const buffer = new AudioBuffer({ length, sampleRate: context.sampleRate });
  buffer.copyToChannel(
    Float32Array.from({ length }, () => Math.random() * 2 - 1),
    0,
  );
  const node = new AudioBufferSourceNode(context, { buffer, loop: true });

  return wrapNode({ node, inputs: {} });
};
