import { enumInput } from '../instance/enum-input.factory.js';
import type { NodeFactory } from '../instance/node-instance.factory.js';
import { paramInput } from '../instance/param-input.factory.js';
import { signalInput } from '../instance/signal-input.factory.js';
import { wrapNode } from '../instance/wrap-node.factory.js';
import { biquadFilter } from './biquad-filter.manifest.js';

export const createBiquadFilter: NodeFactory = (context, params) => {
  const node = context.createBiquadFilter();

  const inputs = {
    in: signalInput(node),
    frequency: paramInput(node.frequency),
    detune: paramInput(node.detune),
    Q: paramInput(node.Q),
    gain: paramInput(node.gain),
    type: enumInput({
      options: biquadFilter.inputs.type.options,
      assign: (option) => {
        node.type = option;
      },
    }),
  };

  return wrapNode({ node, inputs, params });
};
