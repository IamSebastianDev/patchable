import type { EndModel, ModuleModel } from '../model/module-model.js';
import type { NodeModel } from '../model/node-model.js';

const belongsTo = (node: NodeModel) => (end: EndModel) => 'node' in end && end.node === node;

/** Removes a node and every wire to or from one of its ports. */
export const removeNode = ({ nodes, wires }: ModuleModel, node: NodeModel) => {
  const touched = belongsTo(node);

  wires.update((all) => all.filter(({ from, to }) => !touched(from) && !touched(to)));
  nodes.update((all) => all.filter((other) => other !== node));
};
