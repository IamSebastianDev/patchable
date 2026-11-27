import type { NodeManifest } from '@patchable/spec';
import { createNodeModel } from '../model/create-node-model.js';
import type { ModuleModel } from '../model/module-model.js';
import { freeId } from './free-id.js';

export const addNode = ({ nodes }: ModuleModel, manifest: NodeManifest) => {
  const { type } = manifest;
  // Ids are lowercase, which node type names are not all.
  const id = freeId(nodes(), type.toLowerCase());
  const node = createNodeModel({ spec: { id, type }, manifest });
  nodes.update((all) => [...all, node]);

  return node;
};
