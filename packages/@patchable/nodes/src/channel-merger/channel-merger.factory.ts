import type { NodeFactory } from '../instance/node-instance.factory.js';
import { signalInput } from '../instance/signal-input.factory.js';
import { wrapNode } from '../instance/wrap-node.factory.js';

export const createChannelMerger: NodeFactory = (context, params) => {
  const node = context.createChannelMerger(2);
  const inputs = { left: signalInput(node, 0), right: signalInput(node, 1) };

  return wrapNode({ node, inputs, params });
};
