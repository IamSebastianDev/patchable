import type { ModuleSpec } from '@patchable/spec';
import { grundtonPanel } from './grundton-panel.js';

/** More of both than a small rack needs, so that headers do not run out first. */
const CAPACITY = 600;
const HEADERS = 16;

/** The supply, whose overtones are lit while it feeds anything. */
export const grundtonPower: ModuleSpec = {
  name: 'Grundton Power',
  creator: 'Grundton',
  description: `Power supply for modules in the rack: ${CAPACITY} mA, ${HEADERS} headers.`,
  category: 'Power',
  tags: ['power', 'supply', 'psu'],
  hp: 6,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 6, title: 'Power' }).map((control) =>
      control.kind === 'led'
        ? Object.assign({}, control, { behaviour: 'gate' as const, threshold: 0 })
        : control,
    ),
    {
      kind: 'label',
      id: 'rating',
      x: 45,
      y: 90,
      text: `${CAPACITY} mA`,
      plate: true,
      color: 'chalk',
    },
    { kind: 'meter', id: 'load', x: 45, y: 160, color: 'chalk' },
    {
      kind: 'switch',
      id: 'power',
      name: 'Power',
      description: 'Switches on the modules this supply feeds.',
      x: 45,
      y: 312,
      options: ['off', 'on'],
      cap: 'chalk',
    },
    { kind: 'label', id: 'caption', x: 45, y: 354, text: 'Power', size: 7, color: 'chalk' },
  ],
  nodes: [{ id: 'psu', type: 'supply', params: { capacity: CAPACITY, headers: HEADERS } }],
  wires: [
    ['power', 'psu.on'],
    ['psu.load', 'load'],
    ['psu.load', 'lamp_left'],
    ['psu.load', 'lamp_right'],
  ],
};
