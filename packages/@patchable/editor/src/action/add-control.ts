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
  label: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'label', text: 'Label' }, create),
  line: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'line', d: 'M-20 0H20' }, create),
  audio_socket: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'socket', type: 'audio' }, create),
  midi_socket: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'socket', type: 'midi' }, create),
  usb_c: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'socket', type: 'usb-c' }, create),
  usb_b: (id: string, create: CreateGrain) =>
    createControlModel({ id, kind: 'socket', type: 'usb-b' }, create),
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
  label: 'label',
  line: 'line',
  audio_socket: 'socket',
  midi_socket: 'socket',
  usb_c: 'socket',
  usb_b: 'socket',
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
