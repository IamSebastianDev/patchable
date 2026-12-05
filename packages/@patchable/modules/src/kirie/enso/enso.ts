import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { kirieHeader, kirieLabel, kirieMaker } from '../kirie-panel.js';
import { ensoArt } from './enso-art.js';
import { ensoCode } from './enso-code.js';

const parts: PartTexts = {
  open: ['Open', 'How far the gate stands open by itself. Closed lets nothing through.'],
  decay: ['Decay', 'Roughly how long the gate takes to close after a strike or a falling CV.'],
  amount: ['CV amount', 'How far CV opens the gate.'],
  strike: ['Strike', 'Each pulse flings the gate open, and it rings shut.'],
  cv: ['CV', 'A voltage that opens the gate for as long as it is there.'],
  in: ['In', 'The sound to let through.'],
  out: ['Out', 'The sound, louder and brighter the further the gate is open.'],
};

/** A shape of the picture. */
const ink = (id: keyof typeof ensoArt, color: 'coal' | 'chalk' | 'vermilion') =>
  ({ kind: 'line', id, x: 0, y: 0, d: ensoArt[id], width: 0, filled: true, color }) as const;

const picture: Control[] = [
  ink('circle', 'coal'),
  ink('start', 'coal'),
  ink('bristles', 'coal'),
  ink('gaps', 'chalk'),
  ink('splashes', 'coal'),
  ink('band', 'vermilion'),
  ink('sweeps', 'vermilion'),
];

const small = { kind: 'knob', y: 229, size: 27, cap: 'coal' } as const;
const dark = { size: 8, color: 'coal' } as const;
const pale = { size: 8, color: 'chalk' } as const;

/** A low pass gate: one brush circle that opens around its knob. */
export const enso: ModuleSpec = withParts(parts)({
  id: 'Kirie:Ensō',
  name: 'Ensō',
  creator: 'Kirie',
  description: 'Low pass gate that opens and brightens together, and rings like wood when struck.',
  category: 'Filters',
  tags: ['lpg', 'low pass gate', 'filter', 'vca', 'vactrol', 'pluck'],
  manual: `## Getting started

Patch an oscillator to **In** and take **Out** to your output. Patch a clock or the gate of a sequencer to **Strike**: each pulse plucks the sound, and **Decay** sets how long it rings.

## Hold it open

**Open** holds the gate by hand. Patch an envelope or LFO to **CV** and set how far it reaches. The further the gate is open, the louder and brighter the sound.`,
  hp: 8,
  color: 'chalk',
  finish: 'moulded',
  label: '',
  controls: [
    ...picture,
    ...kirieHeader({ name: 'Ensō', type: 'low pass gate', kana: 'えんそう', seal: '円' }),
    {
      kind: 'knob',
      id: 'open',
      x: 58,
      y: 134,
      size: 44,
      min: 0,
      max: 1,
      default: 0.25,
      cap: 'vermilion',
    },
    kirieLabel({ id: 'open_name', x: 100, y: 193, text: 'Open', ...dark }),
    { ...small, id: 'decay', x: 28, min: 0.02, max: 2, default: 0.18, curve: 'exp' },
    { ...small, id: 'amount', x: 92, min: 0, max: 1, default: 0.6 },
    { kind: 'led', id: 'lamp', x: 60, y: 231, size: 8, color: 'vermilion' },
    kirieLabel({ id: 'decay_name', x: 28, y: 251, text: 'Decay', ...dark }),
    kirieLabel({ id: 'amount_name', x: 92, y: 251, text: 'CV', ...dark }),
    {
      kind: 'decal',
      id: 'plate',
      shape: 'square',
      x: 90,
      y: 339,
      size: 46,
      height: 43,
      color: 'coal',
    },
    { kind: 'jack', id: 'strike', x: 30, y: 292, dir: 'in', gate: true },
    { kind: 'jack', id: 'cv', x: 90, y: 292, dir: 'in' },
    { kind: 'jack', id: 'in', x: 30, y: 332, dir: 'in' },
    { kind: 'jack', id: 'out', x: 90, y: 332, dir: 'out' },
    kirieLabel({ id: 'strike_name', x: 30, y: 311, text: 'Strike', ...pale }),
    kirieLabel({ id: 'cv_name', x: 90, y: 311, text: 'CV', ...pale }),
    kirieLabel({ id: 'in_name', x: 30, y: 351, text: 'In', ...pale }),
    kirieLabel({ id: 'out_name', x: 90, y: 352, text: 'Out', ...pale }),
    kirieMaker,
  ],
  nodes: [{ id: 'gate', type: 'firmware', code: ensoCode }],
  wires: [
    ['in', 'gate.in1'],
    ['strike', 'gate.in2'],
    ['cv', 'gate.in3'],
    ['open', 'gate.p1'],
    ['decay', 'gate.p2'],
    ['amount', 'gate.p3'],
    ['gate.out1', 'out'],
    ['gate.out2', 'lamp'],
  ],
});
