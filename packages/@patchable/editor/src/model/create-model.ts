import { grain } from '@grainular/grains';
import type { ManifestRegistry, ModuleSpec } from '@patchable/spec';
import type { CreateGrain } from '../history/create-grain.js';
import { createControlModel } from './create-control-model.js';
import { createNodeModel } from './create-node-model.js';
import { isWired } from './is-wired.js';
import { joinGroups } from './join-groups.js';
import type { EndModel } from './module-model.js';

type Options = {
  /** A spec that has passed the validator, which is not checked again here. */
  readonly spec: ModuleSpec;
  readonly manifests: ManifestRegistry;
  readonly create?: CreateGrain;
};

/** Turns a spec into a model, with names resolved into references. */
export const createModel = ({ spec, manifests, create = grain }: Options) => {
  const controls = new Map(
    spec.controls.map((control) => [control.id, createControlModel(control, create)]),
  );
  const nodes = new Map(
    spec.nodes.map((node) => [
      node.id,
      createNodeModel({ spec: node, manifest: manifests[node.type]!, create }),
    ]),
  );

  spec.controls.forEach((control) => {
    const model = controls.get(control.id)!;
    if (control.kind === 'jack' && model.kind === 'jack') {
      model.normal.set(controls.get(control.normal ?? ''));
    }
    if (control.kind === 'led' && model.kind === 'led') {
      model.behind.set(controls.get(control.behind ?? ''));
    }
  });

  // Parts and nodes are on different sides, so their groups are told apart.
  joinGroups({ parts: [...controls.values()], names: spec.controls.map((c) => c.group), create });
  joinGroups({ parts: [...nodes.values()], names: spec.nodes.map((n) => n.group), create });

  /** `controlId`, or `nodeId.portName`. */
  const end = (name: string): EndModel => {
    const [id = '', port] = name.split('.', 2);

    if (port !== undefined) return nodes.get(id)!.ports[port]!;

    // A validated spec wires no decal.
    const control = controls.get(id)!;
    if (!isWired(control)) throw new Error(`"${id}" cannot be wired.`);

    return control;
  };

  const { name, label, description, category, tags, creator, hp, color, finish, height } = spec;

  return {
    id: create(spec.id),
    name: create(name),
    label: create(label),
    description: create(description),
    manual: create(spec.manual),
    category: create(category),
    tags: create(tags),
    creator: create(creator),
    hp: create(hp),
    color: create(color),
    finish: create(finish),
    height: create(height),
    controls: create([...controls.values()]),
    nodes: create([...nodes.values()]),
    wires: create(spec.wires.map(([from, to]) => ({ from: end(from), to: end(to) }))),
  };
};
