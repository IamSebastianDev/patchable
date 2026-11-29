import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  scale: ['Scale', 'The notes a voltage can land on.'],
  shift: ['Semitones', 'Moves the voltage before it is snapped.'],
  in: ['In', 'A pitch voltage, 1 per octave.'],
  out: ['Out', 'The nearest note of the scale, 1 per octave.'],
};

/**
 * Snaps a voltage, 1 per octave, to the notes of a scale. Semitones moves it
 * before it is snapped.
 */
export const mkQnt: ModuleSpec = withParts(parts)({
  name: 'MK QNT',
  creator: 'Make Krach',
  description: 'Quantizes pitch voltages to a musical scale.',
  label: 'MK QNT',
  category: 'Pitch',
  tags: ['quantizer', 'scale'],
  hp: 6,
  color: 'moss',
  controls: [
    { id: 'screen', kind: 'display', x: 45, y: 62, size: 64 },
    {
      id: 'scale',
      kind: 'switch',
      appearance: 'rotary',
      options: ['chr', 'maj', 'min', 'pen', 'dor', 'blu', 'maj3', 'min3'],
      labels: ['Chrom', 'Maj', 'Min', 'Penta', 'Dor', 'Blues', 'Maj 3', 'Min 3'],
      default: 'chr',
      x: 45,
      y: 106,
    },
    { id: 'shift', kind: 'knob', x: 45, y: 184, min: -12, max: 12, default: 0, size: 36 },
    { id: 'shift_name', kind: 'label', text: 'Semitones', x: 45, y: 218 },
    { id: 'in', kind: 'jack', dir: 'in', x: 45, y: 272 },
    { id: 'in_name', kind: 'label', text: 'In', x: 45, y: 297 },
    { id: 'out', kind: 'jack', dir: 'out', x: 45, y: 336 },
    { id: 'out_name', kind: 'label', text: 'Out', x: 45, y: 362, plate: true },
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
    ['scale', 'screen'],
    ['snap.out', 'out'],
  ],
});
