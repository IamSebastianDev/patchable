import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  level: ['Level', 'How much gets through with nothing at CV.'],
  in: ['In', 'The signal whose loudness is set.'],
  cv: ['CV', 'Added to Level: an envelope here shapes a note.'],
  out: ['Out', 'The signal at its new level.'],
};

/**
 * A volume that voltage turns: what comes in goes out as loud as `cv` says, on
 * top of the knob.
 */
export const vca: ModuleSpec = withParts(parts)({
  name: 'VCA',
  label: 'VCA',
  category: 'Utility',
  hp: 6,
  controls: [
    { id: 'level', kind: 'knob', min: 0, max: 1, default: 0 },
    { id: 'in', kind: 'jack', dir: 'in', x: 22.5, y: 336 },
    { id: 'cv', kind: 'jack', dir: 'in', x: 67.5, y: 336 },
    { id: 'out', kind: 'jack', dir: 'out', x: 45, y: 270 },
    { id: 'level_name', kind: 'label', text: 'Level', x: 45, y: 60 },
    { id: 'out_name', kind: 'label', text: 'Out', plate: true, x: 45, y: 247 },
    { id: 'in_name', kind: 'label', text: 'In', x: 22.5, y: 313 },
    { id: 'cv_name', kind: 'label', text: 'CV', x: 67.5, y: 313 },
  ],
  nodes: [{ id: 'amp', type: 'gain', params: { gain: 0 } }],
  wires: [
    ['in', 'amp.in'],
    ['level', 'amp.gain'],
    ['cv', 'amp.gain'],
    ['amp.out', 'out'],
  ],
});
