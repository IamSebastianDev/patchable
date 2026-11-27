import type { NodeFactory } from '../instance/node-instance.factory.js';
import { paramInput } from '../instance/param-input.factory.js';
import { signalInput } from '../instance/signal-input.factory.js';
import { wrapNode } from '../instance/wrap-node.factory.js';
import { limiter } from './limiter.manifest.js';

/**
 * A compressor set as hard as it goes. The browser's makes up some of the level
 * it takes away, so a lower threshold also brings quiet sounds up.
 */
export const createLimiter: NodeFactory = (context, params) => {
  const node = new DynamicsCompressorNode(context, {
    threshold: limiter.inputs.threshold.default,
    release: limiter.inputs.release.default,
    ratio: 20,
    knee: 0,
    attack: 0.002,
  });
  const inputs = {
    in: signalInput(node),
    threshold: paramInput(node.threshold),
    release: paramInput(node.release),
  };

  return wrapNode({ node, inputs, params });
};
