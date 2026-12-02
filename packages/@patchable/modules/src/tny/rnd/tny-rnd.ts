import type { Control, ModuleSpec } from '@patchable/spec';
import { withParts } from '../../parts/with-parts.js';
import { tnyPanel } from '../tny-panel.js';

const knobs: Control[] = [
  {
    kind: 'knob',
    id: 'tempo',
    x: 15,
    y: 87,
    min: 20,
    max: 300,
    default: 120,
    curve: 'exp',
    size: 20,
    cap: 'coal',
  },
  { kind: 'label', id: 'tempo_name', text: 'BPM', x: 15, y: 108, size: 7 },
  {
    kind: 'knob',
    id: 'smooth',
    x: 15,
    y: 135,
    min: 0,
    max: 2,
    default: 0.1,
    curve: 'square',
    size: 20,
    cap: 'coal',
  },
  { kind: 'label', id: 'smooth_name', text: 'LAG', x: 15, y: 156, size: 7 },
];

/**
 * A new random voltage at every beat, as steps and smoothed, with its own tempo
 * until a clock is patched in. To hold any other signal, there is TNY HOLD.
 */
export const tnyRnd: ModuleSpec = withParts({
  tempo: ['Tempo', 'Beats per minute of its own clock.'],
  smooth: ['Lag', 'Seconds Soft takes to move by 1.'],
  clock: ['Clock', 'An outside clock, used instead of its own.'],
  stepped: ['Step', 'A new random voltage on each beat.'],
  smoothed: ['Soft', 'The same voltages, gliding from one to the next.'],
  gate: ['Gate', 'A pulse on each beat.'],
})({
  id: 'TNY:RND',
  name: 'RND',
  manual: `## Getting started

Patch **Step** or **Soft** to a modulation destination and set **Tempo**. Step jumps to each value; Soft glides between the same values.

Set **Lag** for the glide, or patch an external **Clock** to replace the internal one. **Gate** pulses on each beat.`,
  creator: 'TNY',
  description: 'A random voltage on every beat, stepped and smoothed.',
  label: '',
  category: 'Modulation',
  tags: ['random', 'stepped cv'],
  hp: 2,
  color: 'aluminium',
  finish: 'machined',
  controls: [
    ...tnyPanel({
      title: 'RND',
      jacks: [
        { id: 'clock', dir: 'in', text: 'CLK', y: 190, gate: true },
        { id: 'stepped', dir: 'out', text: 'STEP', y: 234 },
        { id: 'smoothed', dir: 'out', text: 'SOFT', y: 278 },
        { id: 'gate', dir: 'out', text: 'GATE', y: 322, gate: true },
      ],
    }),
    ...knobs,
  ],
  nodes: [
    { id: 'beat', type: 'sequencer', params: { ticks: 1, length: 1 } },
    { id: 'hiss', type: 'noise' },
    { id: 'step', type: 'sampleHold' },
    { id: 'glide', type: 'slew' },
  ],
  wires: [
    ['clock', 'beat.clock'],
    ['tempo', 'beat.tempo'],
    ['beat.gate', 'step.trigger'],
    ['hiss.out', 'step.in'],
    ['step.out', 'stepped'],
    ['step.out', 'glide.in'],
    ['smooth', 'glide.rise'],
    ['smooth', 'glide.fall'],
    ['glide.out', 'smoothed'],
    ['beat.gate', 'gate'],
  ],
});
