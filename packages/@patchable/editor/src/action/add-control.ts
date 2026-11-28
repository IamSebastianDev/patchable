import { grain } from '@grainular/grains';
import type { CreateGrain } from '../history/create-grain.js';
import { createControlModel } from '../model/create-control-model.js';
import type { ModuleModel } from '../model/module-model.js';
import { freeId } from './free-id.js';

/** What can be put on a panel so far: the kinds the rack can play. */
const templates = {
  knob: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'knob', min: 0, max: 1, default: 0.5 }, create),
  slider: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'slider', min: 0, max: 1, default: 0.5 }, create),
  led: (id: string, create: CreateGrain) => createControlModel({ id, kind: 'led' }, create),
  switch: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'switch', options: ['off', 'on'] }, create),
  button: (id: string, create: CreateGrain) => createControlModel({ id, kind: 'button' }, create),
  display: (id: string, create: CreateGrain) => createControlModel({ id, kind: 'display' }, create),
  meter: (id: string, create: CreateGrain) => createControlModel({ id, kind: 'meter' }, create),
  screen: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'screen', size: 80, height: 60 }, create),
  label: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'label', text: 'Label' }, create),
  input: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'jack', dir: 'in' }, create),
  output: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'jack', dir: 'out' }, create),
};

const prefixes = {
  knob: 'knob',
  slider: 'slider',
  led: 'led',
  switch: 'switch',
  button: 'button',
  display: 'display',
  meter: 'meter',
  screen: 'screen',
  label: 'label',
  input: 'in',
  output: 'out',
};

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
