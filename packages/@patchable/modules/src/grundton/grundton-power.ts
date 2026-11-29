import type { Control, ModuleSpec } from '@patchable/spec';
import { grundtonPanel } from './grundton-panel.js';

/** More of both than a small rack needs, so that headers do not run out first. */
const CAPACITY = 600;
const HEADERS = 16;

/** The rails of a Eurorack bus, each with a light and where it stands. */
const rails = [
  ['plus12', '+12', 23],
  ['minus12', '-12', 45],
  ['plus5', '+5', 67],
] as const;

/** On while there is power, however little is drawn. */
const whilePowered = { behaviour: 'gate', threshold: 0 } as const;

/**
 * The supply: a meter, a light for each rail, a socket to feed it and a rocker.
 * Its overtones are lit while there is power.
 */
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
      control.kind === 'led' ? Object.assign({}, control, whilePowered) : control,
    ),
    {
      kind: 'label',
      id: 'rating',
      x: 45,
      y: 84,
      text: `${CAPACITY} mA`,
      plate: true,
      color: 'chalk',
    },
    { kind: 'meter', id: 'load', x: 45, y: 144, color: 'chalk' },
    ...rails.flatMap(([id, text, x]): Control[] => [
      { kind: 'led', id, x, y: 210, size: 8, color: 'chalk', ...whilePowered },
      { kind: 'label', id: `${id}_name`, x, y: 227, text, size: 7 },
    ]),
    // Only for the look of it: the supply makes its power from nothing.
    { kind: 'socket', id: 'usb', type: 'usb-c', x: 45, y: 272 },
    { kind: 'label', id: 'usb_name', x: 45, y: 288, text: 'USB-C', size: 7 },
    {
      kind: 'switch',
      id: 'power',
      name: 'Power',
      description: 'Switches on the modules this supply feeds.',
      appearance: 'rocker',
      x: 45,
      y: 322,
      options: ['off', 'on'],
    },
    { kind: 'label', id: 'caption', x: 45, y: 354, text: 'Power', size: 7, color: 'chalk' },
  ],
  nodes: [{ id: 'psu', type: 'supply', params: { capacity: CAPACITY, headers: HEADERS } }],
  wires: [
    ['power', 'psu.on'],
    ['psu.load', 'load'],
    ['psu.load', 'lamp_left'],
    ['psu.load', 'lamp_right'],
    ...rails.map(([id]): [string, string] => ['psu.load', id]),
  ],
};
