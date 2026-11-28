import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  volume: ['Volume', 'How loud it reaches the speakers.'],
  l: ['Left', 'Audio for the left side. Heard on both while Right is unpatched.'],
  r: ['Right', 'Audio for the right side.'],
};

/**
 * The way to the speakers. `r` is normalled to `l`: patch only `l` and it plays
 * on both sides, patch both for stereo, patch only `r` and only the right plays.
 *
 * The volume starts low, because an oscillator arrives at full scale.
 */
export const output: ModuleSpec = withParts(parts)({
  name: 'Output',
  label: 'OUT',
  category: 'Utility',
  hp: 6,
  controls: [
    { id: 'volume', kind: 'knob', min: 0, max: 1, curve: 'square', default: 0.2 },
    { id: 'l', kind: 'jack', dir: 'in' },
    { id: 'r', kind: 'jack', dir: 'in', normal: 'l' },
    { id: 'volume_name', kind: 'label', text: 'Volume', x: 45, y: 60 },
    { id: 'l_name', kind: 'label', text: 'L', x: 22.5, y: 313 },
    { id: 'r_name', kind: 'label', text: 'R', x: 67.5, y: 313 },
  ],
  nodes: [
    { id: 'stereo', type: 'channelMerger' },
    { id: 'amp', type: 'gain' },
    { id: 'speakers', type: 'destination' },
  ],
  wires: [
    ['l', 'stereo.left'],
    ['r', 'stereo.right'],
    ['stereo.out', 'amp.in'],
    ['volume', 'amp.gain'],
    ['amp.out', 'speakers.in'],
  ],
});
