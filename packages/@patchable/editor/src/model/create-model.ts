import { grain } from '@grainular/grains';
import type { ManifestRegistry, ModuleSpec } from '@patchable/spec';
import { createControlModel } from './create-control-model.js';
import { createNodeModel } from './create-node-model.js';
import type { EndModel } from './module-model.js';

type Options = {
  /** A spec that has passed the validator, which is not checked again here. */
  readonly spec: ModuleSpec;
  readonly manifests: ManifestRegistry;
};

/** Turns a spec into a model, with names resolved into references. */
export const createModel = ({ spec, manifests }: Options) => {
  const controls = new Map(
    spec.controls.map((control) => [control.id, createControlModel(control)]),
  );
  const nodes = new Map(
    spec.nodes.map((node) => [
      node.id,
      createNodeModel({ spec: node, manifest: manifests[node.type]! }),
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

  const { name, title, description, category, hp } = spec;

  return {
    name: grain(name),
    title: grain(title),
    description: grain(description),
    category: grain(category),
    hp: grain(hp),
    controls: grain([...controls.values()]),
    nodes: grain([...nodes.values()]),
    wires: grain(spec.wires.map(([from, to]) => ({ from: end(from), to: end(to) }))),
  };
};
