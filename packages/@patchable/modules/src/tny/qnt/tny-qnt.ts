import type { Control, ModuleSpec } from '@patchable/spec';
import { withParts } from '../../parts/with-parts.js';
import { tnyPanel } from '../tny-panel.js';

/**
 * The scales in the order the knob goes through them. They pair up: a family,
 * then the same family with the star lit. Chromatic comes first and lights all.
 */
const scales = [
  ['chr', 'Chromatic'],
  ['maj', 'Major'],
  ['majp', 'Major penta'],
  ['min', 'Minor'],
  ['pen', 'Minor penta'],
  ['hrm', 'Harmonic minor'],
  ['egy', 'Egyptian'],
  ['whl', 'Whole tone'],
  ['oct2', 'Octatonic 0,2'],
  ['dim', 'Diminished'],
  ['oct1', 'Octatonic 0,1'],
] as const;

/** The lamps from the top: the five families and the star, as far apart as this. */
const lamps = ['maj', 'min', 'hrm', 'whl', 'dim', '*'];
const TOP = 116;
const PITCH = 12;

const lit: Control[] = lamps.flatMap((name, index): Control[] => [
  {
    kind: 'label',
    id: `lamp${index + 1}_name`,
    text: name,
    x: 11,
    y: TOP + index * PITCH,
    size: 7,
  },
  {
    kind: 'led',
    id: `lamp${index + 1}`,
    essential: true,
    x: 24,
    y: TOP + index * PITCH,
    size: 6,
    color: 'moss',
  },
]);

/* Which lamps a place on the knob lights: first the families, then the last two. */
const lightCode = (first: number, count: number) => `// @p1 Scale
// A family for every two scales after chromatic, and the star for the second.
return () => {
  const at = Math.round(p[0]);
  for (let i = 0; i < ${count}; i++) {
    const lamp = ${first} + i;
    const family = lamp === Math.floor((at - 1) / 2);
    const star = lamp === 5 && at % 2 === 0;
    out[i] = at === 0 || family || star ? 1 : 0;
  }
};
`;

const knob = { x: 15, size: 20 } as const;

/**
 * Snaps a voltage, 1 per octave, to the notes of a scale. Bias moves the result
 * up along that scale, which turns it into one of its modes. Laid out after
 * Tune by 2hp.
 */
export const tnyQnt: ModuleSpec = withParts({
  scale: ['Scale', 'The notes a voltage can land on. The lamps tell which.'],
  bias: ['Bias', 'Moves the notes up along the scale, by up to one short of all of it.'],
  bias_cv: ['Bias CV', 'Added to Bias.'],
  in: ['In', 'A pitch voltage, 1 per octave.'],
  out: ['Out', 'The nearest note of the scale, 1 per octave.'],
})({
  id: 'TNY:QNT',
  name: 'QNT',
  manual: `## Getting started

Patch a pitch voltage to **In** and **Out** to an oscillator’s V/Oct input. Choose a **Scale** to constrain the notes.

Turn **Bias** or patch **Bias CV** to move through the scale.`,
  creator: 'TNY',
  description: 'Snaps pitch voltages to one of eleven scales.',
  label: '',
  category: 'Utilities',
  tags: ['quantizer', 'scale'],
  hp: 2,
  color: 'aluminium',
  finish: 'machined',
  controls: [
    ...tnyPanel({
      title: 'QNT',
      jacks: [
        { id: 'in', dir: 'in', text: 'IN', y: 80 },
        { id: 'bias_cv', dir: 'in', text: 'CV', y: 280 },
        { id: 'out', dir: 'out', text: 'OUT', y: 326 },
      ],
    }),
    ...lit,
    {
      kind: 'switch',
      id: 'scale',
      appearance: 'rotary',
      options: scales.map(([option]) => option),
      labels: scales.map(([, label]) => label),
      default: 'chr',
      y: 196,
      cap: 'coal',
      ...knob,
    },
    { kind: 'label', id: 'scale_name', text: 'SCALE', x: 15, y: 213, size: 7 },
    { kind: 'knob', id: 'bias', y: 236, min: 0, max: 1, default: 0, cap: 'coal', ...knob },
    { kind: 'label', id: 'bias_name', text: 'BIAS', x: 15, y: 253, size: 7 },
  ],
  nodes: [
    { id: 'snap', type: 'quantiser' },
    { id: 'families', type: 'firmware', code: lightCode(0, 4) },
    { id: 'rest', type: 'firmware', code: lightCode(4, 2) },
  ],
  wires: [
    ['in', 'snap.in'],
    ['scale', 'snap.scale'],
    ['bias', 'snap.bias'],
    ['bias_cv', 'snap.bias'],
    ['snap.out', 'out'],
    ['scale', 'families.p1'],
    ['scale', 'rest.p1'],
    ['families.out1', 'lamp1'],
    ['families.out2', 'lamp2'],
    ['families.out3', 'lamp3'],
    ['families.out4', 'lamp4'],
    ['rest.out1', 'lamp5'],
    ['rest.out2', 'lamp6'],
  ],
});
