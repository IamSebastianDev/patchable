import { manifests } from '@patchable/nodes';
import { createValidator, type ModuleSpec } from '@patchable/spec';
import { createModel } from '../../src/model/create-model.js';

export const validate = createValidator(manifests);

/** A model of a spec, and what is in it by id. */
export const modelOf = (spec: ModuleSpec) => {
  const model = createModel({ spec, manifests });
  const control = (id: string) => model.controls().find((found) => found.id() === id)!;
  const node = (id: string) => model.nodes().find((found) => found.id() === id)!;

  const knob = (id: string) => {
    const found = control(id);
    if (found.kind !== 'knob') throw new Error(`${id} is not a knob`);

    return found;
  };

  return { model, control, knob, node };
};
