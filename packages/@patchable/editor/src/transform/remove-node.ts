import type { ModuleSpec } from '@patchable/spec';

const touches = (id: string) => (endpoint: string) => endpoint.startsWith(`${id}.`);

/** Removes a node, along with every wire to or from one of its ports. */
export const removeNode = (id: string) => (spec: ModuleSpec) => {
  const touched = touches(id);

  return {
    ...spec,
    nodes: spec.nodes.filter((node) => node.id !== id),
    wires: spec.wires.filter(([from, to]) => !touched(from) && !touched(to)),
  };
};
