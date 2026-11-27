import type { NodeFactory } from '../instance/node-instance.factory.js';
import { paramInput } from '../instance/param-input.factory.js';
import { wrapNode } from '../instance/wrap-node.factory.js';

export const createConstantSource: NodeFactory = (context, params) => {
  const node = context.createConstantSource();
  const inputs = { offset: paramInput(node.offset) };

  return wrapNode({ node, inputs, params });
};
