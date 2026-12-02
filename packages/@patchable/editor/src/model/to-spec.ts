import type { ModuleSpec, Wire } from '@patchable/spec';
import { controlSpec } from './control-spec.js';
import type { EndModel, ModuleModel } from './module-model.js';
import { nodeSpec } from './node-spec.js';
import { present } from './present.js';

/** The name a spec gives to the end of a wire, as things are called now. */
const endName = (end: EndModel) => ('node' in end ? `${end.node.id()}.${end.name}` : end.id());

/** The module as plain data, as it is at this moment. */
export const toSpec = (model: ModuleModel): ModuleSpec => {
  const { name, label, description, category, creator, hp, color, finish, controls, nodes, wires } =
    model;
  const { height, tags } = model;

  return {
    id: model.id() || `${creator()}:${name()}`,
    name: name(),
    creator: creator(),
    ...present({
      label: label(),
      description: description(),
      manual: model.manual(),
      category: category(),
      // With the last tag gone, there is no list of them.
      tags: tags()?.length ? tags() : undefined,
      hp: hp(),
      // An emptied choice is a full module again.
      height: height() || undefined,
      color: color(),
      finish: finish(),
    }),
    controls: controls().map((control) => controlSpec(control)),
    nodes: nodes().map(nodeSpec),
    wires: wires().map(({ from, to }): Wire => [endName(from), endName(to)]),
  };
};
