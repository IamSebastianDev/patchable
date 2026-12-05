import { grain } from '@grainular/grains';
import type { ModuleNode, NodeManifest } from '@patchable/spec';
import type { CreateGrain } from '../history/create-grain.js';
import type { GroupModel } from './group-model.js';
import type { NodeModel, PortModel } from './node-model.js';

type Options = {
  readonly spec: ModuleNode;
  readonly manifest: NodeManifest;
  readonly create?: CreateGrain;
};

/** The manifest decides which ports a node has, and which take a starting value. */
export const createNodeModel = ({ spec, manifest, create = grain }: Options) => {
  const { id, type, x, y, locked, code, params: values = {} } = spec;
  const inputs = Object.entries(manifest.inputs);

  const params = Object.fromEntries(
    inputs
      .filter(([, port]) => port.type !== 'sig' && port.type !== 'sound')
      .map(([name]) => [name, create(values[name])] as const),
  );
  const ports: Record<string, PortModel> = {};
  const node: NodeModel = {
    type,
    id: create(id),
    x: create(x),
    y: create(y),
    locked: create(locked),
    group: create<GroupModel | undefined>(undefined),
    code: create(code),
    params,
    ports,
  };

  // Ports point back at their node, so they can only be made once it exists.
  inputs.forEach(([name, port]) => {
    const cv = 'cv' in port ? port.cv : undefined;
    ports[name] = { node, name, role: 'target', type: port.type, cv };
  });
  Object.entries(manifest.outputs).forEach(([name, port]) => {
    ports[name] = { node, name, role: 'source', type: port.type };
  });

  return node;
};
