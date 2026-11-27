import { enumInput } from '../instance/enum-input.factory.js';
import type { NodeFactory } from '../instance/node-instance.factory.js';
import { paramInput } from '../instance/param-input.factory.js';
import { wrapNode } from '../instance/wrap-node.factory.js';
import { oscillator } from './oscillator.manifest.js';

export const createOscillator: NodeFactory = (context, params) => {
  const node = context.createOscillator();

  const inputs = {
    frequency: paramInput(node.frequency),
    detune: paramInput(node.detune),
    type: enumInput({
      options: oscillator.inputs.type.options,
      assign: (option) => {
        node.type = option;
      },
    }),
  };

  return { ...wrapNode({ node, inputs, params }), drift: node.detune };
};
