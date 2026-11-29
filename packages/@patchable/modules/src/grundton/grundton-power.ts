import type { Control, ModuleSpec } from '@patchable/spec';
import { grundtonPanel } from './grundton-panel.js';

/** More of both than a small rack needs, so that headers do not run out first. */
const CAPACITY = 600;
const HEADERS = 16;

/** From how many mA drawn each load light is on, and where it sits. */
const marks = [
  [0, 195],
  [250, 160],
  [500, 125],
] as const;

/** On while there is power, however little is drawn. */
const whilePowered = { behaviour: 'gate', threshold: 0 } as const;

/**
 * The supply: three lights for how much is drawn, a socket to feed it and a
 * rocker. Its overtones are lit while there is power.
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
    // Green from the bottom up: power, then past each mark of what it can give.
    ...marks.flatMap(([from, y]): Control[] => [
      {
        kind: 'led',
        id: `load${from}`,
        x: 36,
        y,
        size: 12,
        color: 'moss',
        behaviour: 'gate',
        threshold: from / CAPACITY,
      },
      { kind: 'label', id: `load${from}_name`, x: 60, y, text: String(from), size: 7 },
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
    ['psu.load', 'lamp_left'],
    ['psu.load', 'lamp_right'],
    ...marks.map(([from]): [string, string] => ['psu.load', `load${from}`]),
  ],
};
