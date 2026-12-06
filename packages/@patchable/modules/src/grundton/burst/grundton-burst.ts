import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { burstCode } from './grundton-burst-code.js';
import { grundtonPanel } from '../grundton-panel.js';

const parts: PartTexts = {
  count: ['Count', '1 to 16 pulses, including the first. Sampled with Count CV at each trigger.'],
  rate: ['Rate', '1 to 100 Hz. Sampled with Rate CV at each trigger.'],
  width: [
    'Width',
    'Requested high duration, 1 to 100 ms. Sampled at trigger time and limited to one sample less than the pulse interval.',
  ],
  hit: [
    'Hit',
    'Starts a burst by hand. Holding it does not repeat; another press restarts from pulse one.',
  ],
  trigger: [
    'Trigger',
    'A rising edge above 0.5 starts or restarts a burst immediately. A held gate starts only once.',
  ],
  reset: [
    'Reset',
    'Above 0.5, stops the burst and holds both outputs low. Takes priority over Hit and Trigger.',
  ],
  count_cv: [
    'Count CV',
    'Adds pulses to Count, rounded to the nearest integer and clamped to 1–16 at each trigger. Unpatched, zero.',
  ],
  rate_cv: ['Rate CV', 'Adds Hz to Rate, clamped to 1–100 Hz at each trigger. Unpatched, zero.'],
  pulse: ['Pulse', 'The selected number of 0/1 pulses. The first starts on the trigger sample.'],
  active: [
    'Active',
    '1 throughout the burst, including gaps, until its last pulse finishes. Otherwise 0.',
  ],
};

const knobs = [
  { id: 'count', text: 'Count', x: 15, y: 96, min: 1, max: 16, default: 4, format: 'whole' },
  {
    id: 'rate',
    text: 'Rate',
    x: 45,
    y: 96,
    min: 1,
    max: 100,
    default: 10,
    curve: 'exp',
    format: 'hz',
  },
  {
    id: 'width',
    text: 'Width',
    x: 15,
    y: 152,
    min: 0.001,
    max: 0.1,
    default: 0.01,
    curve: 'exp',
    format: 'time',
  },
] as const;

const jacks = [
  { id: 'pulse', text: 'Out', dir: 'out', gate: true, x: 15, y: 214 },
  { id: 'active', text: 'Run', dir: 'out', gate: true, x: 45, y: 214 },
  { id: 'trigger', text: 'Trig', dir: 'in', gate: true, x: 15, y: 278 },
  { id: 'reset', text: 'Reset', dir: 'in', gate: true, x: 45, y: 278 },
  { id: 'count_cv', text: 'N CV', dir: 'in', gate: false, x: 15, y: 331 },
  { id: 'rate_cv', text: 'Hz CV', dir: 'in', gate: false, x: 45, y: 331 },
] as const;

/** One trigger becomes a pulse or a short fill, with a second gate for its whole duration. */
export const grundtonBurst: ModuleSpec = withParts(parts)({
  id: 'Grundton:Burst',
  name: 'Burst',
  manual: `## Getting started

Send a trigger to **Trigger**, or press **Hit**, and patch **Pulse** to a voice or sequencer. Set **Count**, **Rate**, and **Width** to shape the burst.

**Active** stays high throughout the burst. A new trigger restarts it; **Reset** stops it. Count and rate CV are sampled when the burst starts.`,
  creator: 'Grundton',
  description:
    'Turns a trigger into one pulse or a finite burst, with count, rate and width control.',
  category: 'Clocks',
  tags: ['burst', 'pulse generator', 'ratchet', 'trigger', 'fill', 'one-shot'],
  hp: 4,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 4, title: 'Burst' }).filter(({ kind }) => kind !== 'led'),
    ...knobs.flatMap(({ text, ...knob }): Control[] => [
      { kind: 'knob', ...knob, size: 20, cap: 'chalk' },
      { kind: 'label', id: `${knob.id}_name`, x: knob.x, y: knob.y + 23, text, size: 7 },
    ]),
    {
      kind: 'button',
      id: 'hit',
      x: 45,
      y: 152,
      size: 20,
      shape: 'square',
      cap: 'chalk',
      color: 'chalk',
    },
    { kind: 'label', id: 'hit_name', x: 45, y: 175, text: 'Hit', size: 7 },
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
  nodes: [{ id: 'burst', type: 'firmware', code: burstCode }],
  wires: [
    ['count', 'burst.p1'],
    ['rate', 'burst.p2'],
    ['width', 'burst.p3'],
    ['trigger', 'burst.in1'],
    ['hit', 'burst.in2'],
    ['reset', 'burst.in3'],
    ['count_cv', 'burst.in4'],
    ['rate_cv', 'burst.in5'],
    ['burst.out1', 'pulse'],
    ['burst.out2', 'active'],
  ],
});
