import { grain } from '@grainular/grains';
import type { ManifestRegistry, ModuleSpec } from '@patchable/spec';
import type { CreateGrain } from '../history/create-grain.js';
import { createControlModel } from './create-control-model.js';
import { createNodeModel } from './create-node-model.js';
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
    if (control.kind !== 'jack' || model.kind !== 'jack') return;

    model.normal.set(controls.get(control.normal ?? ''));
  });

  /** `controlId`, or `nodeId.portName`. */
  const end = (name: string): EndModel => {
    const [id = '', port] = name.split('.', 2);

    return port === undefined ? controls.get(id)! : nodes.get(id)!.ports[port]!;
  };

  const { name, title, description, category, hp, color, finish } = spec;

  return {
    name: create(name),
    title: create(title),
    description: create(description),
    category: create(category),
    hp: create(hp),
    color: create(color),
    finish: create(finish),
    controls: create([...controls.values()]),
    nodes: create([...nodes.values()]),
    wires: create(spec.wires.map(([from, to]) => ({ from: end(from), to: end(to) }))),
  };
};
