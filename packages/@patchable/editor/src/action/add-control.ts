import { grain } from '@grainular/grains';
import type { CreateGrain } from '../history/create-grain.js';
import { createControlModel } from '../model/create-control-model.js';
import type { ModuleModel } from '../model/module-model.js';
import { freeId } from './free-id.js';

/** What can be put on a panel so far: the kinds the rack can play. */
const templates = {
  knob: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'knob', label: 'Knob', min: 0, max: 1, default: 0.5 }, create),
  slider: (id: string, create: CreateGrain) =>
    createControlModel(
      { id, kind: 'slider', label: 'Slider', min: 0, max: 1, default: 0.5 },
      create,
    ),
  led: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'led', label: 'LED' }, create),
  input: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'jack', label: 'In', dir: 'in' }, create),
  output: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'jack', label: 'Out', dir: 'out' }, create),
};

const prefixes = { knob: 'knob', slider: 'slider', led: 'led', input: 'in', output: 'out' };

export type Part = keyof typeof templates;

type Options = {
  readonly model: ModuleModel;
  readonly part: Part;
  readonly create?: CreateGrain;
};

export const addControl = ({ model: { controls }, part, create = grain }: Options) => {
  const control = templates[part](freeId(controls(), prefixes[part]), create);
  controls.update((all) => [...all, control]);

  return control;
};
