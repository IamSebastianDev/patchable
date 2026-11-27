import type { NodeFactory } from '../instance/node-instance.factory.js';
import { paramInput } from '../instance/param-input.factory.js';
import { signalInput } from '../instance/signal-input.factory.js';
import { wrapNode } from '../instance/wrap-node.factory.js';

export const createGain: NodeFactory = (context, params) => {
  const node = context.createGain();
  const inputs = { in: signalInput(node), gain: paramInput(node.gain) };

  return wrapNode({ node, inputs, params });
};
