import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { kirieHeader, kirieLabel, kirieMaker } from '../kirie-panel.js';
import { namiArt } from './nami-art.js';

const parts: PartTexts = {
  rate: ['Rate', 'How fast the wave goes, in Hz.'],
  shape: ['Shape', 'From a sine through a triangle and a rising ramp to a square.'],
  amount: ['CV amount', 'How far CV moves the rate: at full, each 1 is four octaves.'],
  cv: ['Rate CV', 'A voltage that speeds the wave up or slows it down.'],
  reset: ['Reset', 'Each pulse starts the wave over.'],
  bi: ['Bipolar', 'The wave around zero, from -1 to 1.'],
  uni: ['Unipolar', 'The same wave from 0 to 1.'],
};

/** A shape of the picture. */
const ink = (id: keyof typeof namiArt, color: 'coal' | 'chalk') =>
  ({ kind: 'line', id, x: 0, y: 0, d: namiArt[id], width: 0, filled: true, color }) as const;

const picture: Control[] = [
  { kind: 'decal', id: 'sun', shape: 'circle', x: 36, y: 94, size: 68, color: 'vermilion' },
  ink('sea', 'coal'),
  ink('claws', 'coal'),
  ink('knuckles', 'coal'),
  ink('spray', 'coal'),
  ink('lip', 'chalk'),
  ink('water', 'chalk'),
];

const small = { kind: 'knob', y: 249, size: 27, min: 0, max: 1, cap: 'chalk' } as const;
const pale = { size: 8, color: 'chalk' } as const;

/** One wave with a shape to turn, rising and curling over the sun. */
export const nami: ModuleSpec = withParts(parts)({
  id: 'Kirie:Nami',
  name: 'Nami',
  creator: 'Kirie',
  description: 'LFO that morphs from sine through triangle and ramp to square.',
  category: 'Modulation',
  tags: ['lfo', 'modulation', 'morphing', 'reset'],
  manual: `## Getting started

Patch **±** or **+** to a modulation input and set **Rate**. **±** swings around zero; **+** stays between 0 and 1, and the lamp follows it.

## Shape and drive it

Turn **Shape** from a sine through a triangle and a rising ramp to a square. Patch a clock to **Reset** to start the wave over on each pulse, or a voltage to **CV** and set how far it moves the rate.`,
  hp: 8,
  color: 'chalk',
  finish: 'moulded',
  label: '',
  controls: [
    ...picture,
    ...kirieHeader({ name: 'Nami', type: 'LFO', widths: [59, 14], kana: 'なみ', seal: '波' }),
    {
      kind: 'knob',
      id: 'rate',
      x: 36,
      y: 90,
      size: 42,
      min: 0.02,
      max: 50,
      default: 1,
      curve: 'exp',
      cap: 'coal',
    },
    kirieLabel({ id: 'rate_name', x: 36, y: 120, text: 'Rate', ...pale }),
    { ...small, id: 'shape', x: 28, default: 0 },
    { ...small, id: 'amount', x: 92, default: 0.25 },
    { kind: 'led', id: 'lamp', x: 60, y: 251, size: 8, color: 'vermilion' },
    kirieLabel({ id: 'shape_name', x: 28, y: 271, text: 'Shape', ...pale }),
    kirieLabel({ id: 'amount_name', x: 92, y: 271, text: 'CV', ...pale }),
    {
      kind: 'decal',
      id: 'plate',
      shape: 'square',
      x: 60,
      y: 339,
      size: 106,
      height: 43,
      color: 'vermilion',
    },
    { kind: 'jack', id: 'cv', x: 30, y: 292, dir: 'in' },
    { kind: 'jack', id: 'reset', x: 90, y: 292, dir: 'in', gate: true },
    { kind: 'jack', id: 'bi', x: 30, y: 332, dir: 'out' },
    { kind: 'jack', id: 'uni', x: 90, y: 332, dir: 'out' },
    kirieLabel({ id: 'cv_name', x: 30, y: 311, text: 'CV', ...pale }),
    kirieLabel({ id: 'reset_name', x: 90, y: 311, text: 'Reset', ...pale }),
    kirieLabel({ id: 'bi_name', x: 30, y: 352, text: '±', ...pale, size: 11 }),
    kirieLabel({ id: 'uni_name', x: 90, y: 352, text: '+', ...pale, size: 11 }),
    kirieMaker,
  ],
  nodes: [
    { id: 'wave', type: 'lfo' },
    // At full amount each 1 of CV is four octaves.
    { id: 'depth', type: 'gain' },
    { id: 'octaves', type: 'gain', params: { gain: 4 } },
  ],
  wires: [
    ['rate', 'wave.frequency'],
    ['shape', 'wave.shape'],
    ['reset', 'wave.reset'],
    ['amount', 'depth.gain'],
    ['cv', 'depth.in'],
    ['depth.out', 'octaves.in'],
    ['octaves.out', 'wave.octaveCv'],
    ['wave.out', 'bi'],
    ['wave.positive', 'uni'],
    ['wave.positive', 'lamp'],
  ],
});
