import { grain } from '@grainular/grains';
import type { NodeManifest } from '@patchable/spec';
import type { CreateGrain } from '../history/create-grain.js';
import { createNodeModel } from '../model/create-node-model.js';
import type { ModuleModel } from '../model/module-model.js';
import { freeId } from './free-id.js';

type Options = {
  readonly model: ModuleModel;
  readonly manifest: NodeManifest;
  readonly create?: CreateGrain;
};

export const addNode = ({ model: { nodes }, manifest, create = grain }: Options) => {
  const { type } = manifest;
  // Ids are lowercase, which node type names are not all.
  const id = freeId(nodes(), type.toLowerCase());
  const node = createNodeModel({ spec: { id, type }, manifest, create });
  nodes.update((all) => [...all, node]);

  return node;
};
