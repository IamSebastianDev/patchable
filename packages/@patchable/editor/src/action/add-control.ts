import { createControlModel } from '../model/create-control-model.js';
import type { ModuleModel } from '../model/module-model.js';
import { freeId } from './free-id.js';

/** What can be put on a panel so far: the kinds the rack can play. */
const templates = {
  knob: (id: string) =>
    createControlModel({ id, kind: 'knob', label: 'Knob', min: 0, max: 1, default: 0.5 }),
  input: (id: string) => createControlModel({ id, kind: 'jack', label: 'In', dir: 'in' }),
  output: (id: string) => createControlModel({ id, kind: 'jack', label: 'Out', dir: 'out' }),
};

const prefixes = { knob: 'knob', input: 'in', output: 'out' };

export type Part = keyof typeof templates;

export const addControl = ({ controls }: ModuleModel, part: Part) => {
  const control = templates[part](freeId(controls(), prefixes[part]));
  controls.update((all) => [...all, control]);

  return control;
};
