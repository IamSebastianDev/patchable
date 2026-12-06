import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { grundtonPanel } from '../grundton-panel.js';

const parts: PartTexts = {
  threshold: [
    'Threshold',
    'From -1 to +1 in signal units. Threshold CV adds to this without clamping.',
  ],
  in: ['In', 'The bipolar CV or audio to compare. Unpatched, zero.'],
  cv: ['Threshold CV', 'Adds to Threshold in the same signal units. Unpatched, zero.'],
  gate: ['Gate', '1 strictly above the effective threshold; 0 at or below it.'],
  inverse: ['Inverse', 'The opposite gate: 0 above the threshold, otherwise 1.'],
};

const jacks = [
  { id: 'gate', text: 'Gate', dir: 'out', gate: true, x: 15, y: 188 },
  { id: 'inverse', text: 'Inv', dir: 'out', gate: true, x: 45, y: 188 },
  { id: 'in', text: 'In', dir: 'in', gate: false, x: 15, y: 278 },
  { id: 'cv', text: 'CV', dir: 'in', gate: false, x: 45, y: 278 },
] as const;

/** CV stays on the sample path, so even a one-sample crossing can become a gate. */
const code = `// @in1 Signal
// @in2 Threshold CV
// @p1 Threshold
// @out1 Gate
// @out2 Inverse

return () => {
  const threshold = p[0] + inputs[1];
  const gate = Number(inputs[0] > threshold);
  out[0] = gate;
  out[1] = 1 - gate;
};
`;

/** One level comparison and its inverse, with no hysteresis or stored gate state. */
export const grundtonComparator: ModuleSpec = withParts(parts)({
  id: 'Grundton:Comparator',
  name: 'Comparator',
  manual: `## Getting started

Patch an LFO, envelope, or audio signal to **In** and set **Threshold**. **Gate** goes high when the signal rises above it.

Use **Inverse** for the opposite state, or patch modulation to **Threshold CV** to move the switching point.`,
  creator: 'Grundton',
  description: 'Turns CV or audio above an adjustable threshold into a gate and its inverse.',
  category: 'Utilities',
  tags: ['comparator', 'threshold', 'gate', 'pulse', 'level detector'],
  hp: 4,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 4, title: 'Comp' }).filter(({ kind }) => kind !== 'led'),
    {
      kind: 'knob',
      id: 'threshold',
      x: 30,
      y: 105,
      size: 36,
      min: -1,
      max: 1,
      default: 0,
      cap: 'chalk',
    },
    { kind: 'label', id: 'threshold_name', x: 30, y: 144, text: 'Threshold', size: 7 },
    ...jacks.flatMap(({ id, text, dir, gate, x, y }): Control[] => [
      { kind: 'jack', id, dir, gate, x, y },
      {
        kind: 'label',
        id: `${id}_name`,
        x,
        y: y + 23,
        text,
        size: 7,
        color: 'chalk',
        plate: dir === 'out',
      },
    ]),
  ],
  nodes: [{ id: 'compare', type: 'firmware', code }],
  wires: [
    ['threshold', 'compare.p1'],
    ['in', 'compare.in1'],
    ['cv', 'compare.in2'],
    ['compare.out1', 'gate'],
    ['compare.out2', 'inverse'],
  ],
});
