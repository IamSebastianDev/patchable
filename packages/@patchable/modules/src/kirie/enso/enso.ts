import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { kirieHeader, kirieLabel, kirieMaker } from '../kirie-panel.js';
import { ensoArt } from './enso-art.js';

const parts: PartTexts = {
  open: ['Open', 'How far the gate stands open by itself. Closed lets nothing through.'],
  decay: ['Decay', 'Seconds the gate takes to close after a strike.'],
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
  ink('circle', 'vermilion'),
  ink('start', 'vermilion'),
  ink('bristles', 'vermilion'),
  ink('gaps', 'chalk'),
  ink('splashes', 'vermilion'),
  ink('band', 'coal'),
  ink('sweeps', 'coal'),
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
    ...kirieHeader({
      name: 'Ensō',
      type: 'low pass gate',
      widths: [53, 58],
      kana: 'えんそう',
      seal: '円',
    }),
    {
      kind: 'knob',
      id: 'open',
      x: 58,
      y: 134,
      size: 44,
      min: 0,
      max: 1,
      default: 0.25,
      cap: 'coal',
    },
    kirieLabel({ id: 'open_name', x: 100, y: 193, text: 'Open', ...dark }),
    { ...small, id: 'decay', x: 28, min: 0.03, max: 4, default: 0.5, curve: 'exp' },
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
      color: 'vermilion',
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
  nodes: [
    // A strike: up at once, and down along a curve that is quick first and slow to
    // arrive, as the tail of a vactrol is.
    {
      id: 'ring',
      type: 'contour',
      params: { attack: 0.002, sustain: 0, shape: 1, mode: 'trig' },
    },
    { id: 'held', type: 'constantSource' },
    { id: 'depth', type: 'gain' },
    // Open, CV and the strike add up, and are kept between 0 and 1: moved to
    // either side of zero, clipped, and moved back.
    { id: 'centre', type: 'constantSource', params: { offset: -0.5 } },
    { id: 'clamp', type: 'shaper', params: { curve: 'clip', drive: 2 } },
    { id: 'half', type: 'gain', params: { gain: 0.5 } },
    { id: 'lift', type: 'constantSource', params: { offset: 0.5 } },
    { id: 'level', type: 'gain' },
    // From 30 Hz closed to about 18 kHz open, in cents.
    { id: 'sweep', type: 'gain', params: { gain: 11000 } },
    // Rounded off a little on the way in, for warmth.
    { id: 'warm', type: 'shaper', params: { curve: 'soft', drive: 0.8 } },
    { id: 'makeup', type: 'gain', params: { gain: 1.25 } },
    { id: 'tone', type: 'biquadFilter', params: { frequency: 30, Q: -3 } },
    { id: 'gate', type: 'gain', params: { gain: 0 } },
  ],
  wires: [
    ['strike', 'ring.gate'],
    ['decay', 'ring.decay'],
    ['decay', 'ring.release'],
    ['open', 'held.offset'],
    ['amount', 'depth.gain'],
    ['cv', 'depth.in'],
    ['ring.out', 'clamp.in'],
    ['held.out', 'clamp.in'],
    ['depth.out', 'clamp.in'],
    ['centre.out', 'clamp.in'],
    ['clamp.out', 'half.in'],
    ['half.out', 'level.in'],
    ['lift.out', 'level.in'],
    ['level.out', 'sweep.in'],
    ['sweep.out', 'tone.detune'],
    ['level.out', 'gate.gain'],
    ['in', 'warm.in'],
    ['warm.out', 'makeup.in'],
    ['makeup.out', 'tone.in'],
    ['tone.out', 'gate.in'],
    ['gate.out', 'out'],
    ['level.out', 'lamp'],
  ],
});
