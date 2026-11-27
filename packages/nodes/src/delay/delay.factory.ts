import type { NodeFactory } from '../instance/node-instance.factory.js';
import { paramInput } from '../instance/param-input.factory.js';
import { signalInput } from '../instance/signal-input.factory.js';
import { wrapNode } from '../instance/wrap-node.factory.js';
import { MAX_DELAY_SECONDS } from './max-delay-seconds.manifest.js';

export const createDelay: NodeFactory = (context, params) => {
  const node = context.createDelay(MAX_DELAY_SECONDS);
  const inputs = { in: signalInput(node), delayTime: paramInput(node.delayTime) };

  return wrapNode({ node, inputs, params });
};
