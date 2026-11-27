import type { ModuleNode, ModuleSpec } from '@patchable/spec';

type Options = {
  readonly id: string;
  readonly change: (node: ModuleNode) => ModuleNode;
};

export const updateNode =
  ({ id, change }: Options) =>
  (spec: ModuleSpec) => ({
    ...spec,
    nodes: spec.nodes.map((node) => (node.id === id ? change(node) : node)),
  });
