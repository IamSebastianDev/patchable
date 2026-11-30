import type { Control, ModuleSpec } from '@patchable/spec';
import { withParts } from '../parts/with-parts.js';
import { tnyPanel } from './tny-panel.js';

/**
 * The scales, each with a name short enough for a 2 HP column. The switch is
 * given no names of its own, which would not fit: each is printed beside its lamp.
 */
const scales = [
  ['chr', 'chr'],
  ['maj', 'maj'],
  ['min', 'min'],
  ['pen', 'pen'],
  ['dor', 'dor'],
  ['blu', 'blu'],
  ['maj3', 'ma3'],
  ['min3', 'mi3'],
] as const;

/** Where the lamps of the switch fall: as far apart as it sets them. */
const TOP = 74;
const PITCH = 12;

const names: Control[] = scales.map(([option, text], index) => ({
  kind: 'label',
  id: `${option}_name`,
  text,
  x: 19,
  y: TOP + index * PITCH,
  size: 7,
}));

/**
 * Snaps a voltage, 1 per octave, to the notes of a scale. Semitones moves it
 * before it is snapped.
 */
export const tnyQnt: ModuleSpec = withParts({
  scale: ['Scale', 'The notes a voltage can land on.'],
  shift: ['Semitones', 'Moves the voltage before it is snapped.'],
  in: ['In', 'A pitch voltage, 1 per octave.'],
  out: ['Out', 'The nearest note of the scale, 1 per octave.'],
})({
  name: 'TNY QNT',
  creator: 'TNY',
  description: 'Snaps pitch voltages to a musical scale.',
  label: '',
  category: 'Pitch',
  tags: ['quantizer', 'scale'],
  hp: 2,
  color: 'aluminium',
  finish: 'machined',
  controls: [
    ...tnyPanel({
      title: 'QNT',
      jacks: [
        { id: 'in', dir: 'in', text: 'IN', y: 262 },
        { id: 'out', dir: 'out', text: 'OUT', y: 322 },
      ],
    }),
    {
      kind: 'switch',
      id: 'scale',
      appearance: 'leds',
      options: scales.map(([option]) => option),
      labels: scales.map(() => ''),
      default: 'chr',
      x: 9,
      // The middle of its column of lamps.
      y: TOP + (PITCH * (scales.length - 1)) / 2,
    },
    ...names,
    { kind: 'knob', id: 'shift', x: 15, y: 198, min: -12, max: 12, default: 0, size: 18 },
    { kind: 'label', id: 'shift_name', text: 'ST', x: 15, y: 218, size: 7 },
  ],
  nodes: [
    { id: 'snap', type: 'quantiser' },
    { id: 'moved', type: 'constantSource', params: { offset: 0 } },
    { id: 'semitone', type: 'gain', params: { gain: 0.0833333 } },
  ],
  wires: [
    ['in', 'snap.in'],
    ['shift', 'moved.offset'],
    ['moved.out', 'semitone.in'],
    ['semitone.out', 'snap.in'],
    ['scale', 'snap.scale'],
    ['snap.out', 'out'],
  ],
});
