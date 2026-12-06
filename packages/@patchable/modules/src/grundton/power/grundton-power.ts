import type { Control, ModuleSpec } from '@patchable/spec';
import { grundtonPanel } from '../grundton-panel.js';

/** More of both than a small rack needs, so that headers do not run out first. */
const CAPACITY = 600;
const HEADERS = 16;

/** The rails of a Eurorack bus, each with a light, from the top. */
const rails = [
  ['plus12', '+12', 125],
  ['minus12', '-12', 160],
  ['plus5', '+5', 195],
] as const;

/** On while there is power, however little is drawn. */
const whilePowered = { behaviour: 'gate', threshold: 0 } as const;

/**
 * The supply: a light for each rail, a socket to feed it and a rocker. What is
 * drawn shows on pointing at the lights. Its overtones are lit while there is
 * power.
 */
export const grundtonPower: ModuleSpec = {
  id: 'Grundton:Power',
  name: 'Power',
  manual: `## Getting started

Switch **Power** on to power the modules connected to this supply. Look behind the rack to inspect or change the power connections.

The supply has a finite current and header capacity; the rack’s power settings show its load.`,
  creator: 'Grundton',
  description: `Power supply for modules in the rack: ${CAPACITY} mA, ${HEADERS} headers.`,
  category: 'Utilities',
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
    ...rails.flatMap(([id, text, y]): Control[] => [
      { kind: 'led', id, essential: true, x: 36, y, size: 12, color: 'moss', ...whilePowered },
      { kind: 'label', id: `${id}_name`, x: 60, y, text, size: 7 },
    ]),
    // Over the lights, so that pointing at any of them says what is drawn.
    { kind: 'meter', id: 'load', essential: true, x: 45, y: 160, style: 'readout' },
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
    ['psu.load', 'load'],
    ...rails.map(([id]): [string, string] => ['psu.load', id]),
  ],
};
