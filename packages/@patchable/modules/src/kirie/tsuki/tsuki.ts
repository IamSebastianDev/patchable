import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { kirieHeader, kirieLabel, kirieMaker } from '../kirie-panel.js';
import { tsukiArt } from './tsuki-art.js';

const parts: PartTexts = {
  attack: ['Attack', 'Seconds to rise to the top.'],
  decay: ['Decay', 'Seconds to fall from the top to the sustain level.'],
  sustain: ['Sustain', 'The level kept for as long as the gate or Hold is up.'],
  release: ['Release', 'Seconds to die away once both are down.'],
  curve: [
    'Curve',
    'Fully left the stages are straight lines; to the right they bend, quick first and slow to arrive.',
  ],
  gate: ['Gate', 'Starts the envelope, and keeps it up while high.'],
  hold: ['Hold', 'While high, the envelope stays at sustain, whatever Gate does.'],
  out: ['Out', 'The envelope, from 0 to 1.'],
};

/** A shape of the picture. */
const ink = (id: keyof typeof tsukiArt, color: 'coal' | 'chalk') =>
  ({ kind: 'line', id, x: 0, y: 0, d: tsukiArt[id], width: 0, filled: true, color }) as const;

const picture: Control[] = [
  { kind: 'decal', id: 'moon', shape: 'circle', x: 56, y: 94, size: 62, color: 'vermilion' },
  ink('clouds', 'coal'),
  ink('water', 'coal'),
  ink('light', 'chalk'),
];

const time = { min: 0.003, max: 10, curve: 'exp', format: 'time' } as const;

const stages = [
  { id: 'attack', mark: 'A', range: { ...time, default: 0.01 } },
  { id: 'decay', mark: 'D', range: { ...time, default: 0.2 } },
  { id: 'sustain', mark: 'S', range: { min: 0, max: 1, default: 0.6 } },
  { id: 'release', mark: 'R', range: { ...time, default: 0.4 } },
] as const;

const faders = stages.flatMap(({ id, mark, range }, index): Control[] => {
  const x = 18 + index * 28;

  return [
    { kind: 'slider', id, x, y: 176, size: 92, style: 'upright', cap: 'coal', ...range },
    kirieLabel({ id: `${id}_name`, x, y: 233, text: mark, size: 10, color: 'coal' }),
  ];
});

const pale = { size: 8, color: 'chalk' } as const;

/** A plain envelope, under a full moon. */
export const tsuki: ModuleSpec = withParts(parts)({
  id: 'Kirie:Tsuki',
  name: 'Tsuki',
  creator: 'Kirie',
  description: 'Plain ADSR envelope with an input that holds it at sustain.',
  category: 'Modulation',
  tags: ['envelope', 'adsr', 'modulation', 'gate'],
  manual: `## Getting started

Patch the gate of a sequencer or keyboard to **Gate** and **Out** to the CV of an amplifier or filter. **A**, **D** and **R** are times; **S** is the level it settles at while the gate is up. **Curve** bends the stages, from straight lines to quick starts and long tails.

## Hold

While **Hold** is high the envelope goes to the sustain level and stays there, for a drone or a held note.`,
  hp: 8,
  color: 'chalk',
  finish: 'moulded',
  label: '',
  controls: [
    ...picture,
    ...kirieHeader({ name: 'Tsuki', type: 'ADSR', widths: [64, 19], kana: 'つき', seal: '月' }),
    ...faders,
    { kind: 'led', id: 'lamp', x: 60, y: 259, size: 8, color: 'vermilion' },
    {
      kind: 'decal',
      id: 'plate',
      shape: 'square',
      x: 90,
      y: 339,
      size: 46,
      height: 43,
      color: 'vermilion',
    },
    {
      kind: 'knob',
      id: 'curve',
      x: 30,
      y: 292,
      size: 27,
      min: 0,
      max: 1,
      default: 0.6,
      cap: 'chalk',
    },
    { kind: 'jack', id: 'hold', x: 90, y: 292, dir: 'in', gate: true },
    { kind: 'jack', id: 'gate', x: 30, y: 332, dir: 'in', gate: true },
    { kind: 'jack', id: 'out', x: 90, y: 332, dir: 'out' },
    kirieLabel({ id: 'curve_name', x: 30, y: 311, text: 'Curve', ...pale }),
    kirieLabel({ id: 'hold_name', x: 90, y: 311, text: 'Hold', ...pale }),
    kirieLabel({ id: 'gate_name', x: 30, y: 352, text: 'Gate', ...pale }),
    kirieLabel({ id: 'out_name', x: 90, y: 352, text: 'Out', ...pale }),
    kirieMaker,
  ],
  nodes: [
    // Either of the two keeps the gate up.
    { id: 'either', type: 'logic', params: { mode: 'or' } },
    { id: 'shape', type: 'contour' },
  ],
  wires: [
    ['gate', 'either.a'],
    ['hold', 'either.b'],
    ['either.out', 'shape.gate'],
    ['curve', 'shape.shape'],
    ...stages.map(({ id }): [string, string] => [id, `shape.${id}`]),
    ['shape.out', 'out'],
    ['shape.out', 'lamp'],
  ],
});
