import type { NodeFactory } from '../instance/node-instance.factory.js';
import { startNode } from '../instance/start-node.factory.js';

/** The rack does the supplying, so in audio there is only a silent `load`. */
export const createSupply: NodeFactory = (context) => {
  const load = new ConstantSourceNode(context, { offset: 0 });
  // Nothing in audio depends on these: the rack reads them from the spec.
  const rating = { set: () => undefined, connect: () => undefined };
  const on = { set: () => undefined };

  return {
    inputs: { capacity: rating, headers: rating, on },
    outputs: { load },
    dispose: startNode(load),
  };
};
