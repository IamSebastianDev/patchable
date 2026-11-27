import type { ModuleSpec } from '@patchable/spec';
import { freeId } from './free-id.js';

export const addNode = (type: string) => (spec: ModuleSpec) => {
  // Ids are lowercase, which node type names are not all.
  const id = freeId(spec.nodes, type.toLowerCase());

  return { ...spec, nodes: [...spec.nodes, { id, type }] };
};
