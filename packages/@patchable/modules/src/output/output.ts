import type { ModuleSpec } from '@patchable/spec';

/**
 * The way to the speakers. `r` is normalled to `l`: patch only `l` and it plays
 * on both sides, patch both for stereo, patch only `r` and only the right plays.
 *
 * The volume starts low, because an oscillator arrives at full scale.
 */
export const output: ModuleSpec = {
  name: 'Output',
  title: 'OUT',
  category: 'Utility',
  hp: 6,
  controls: [
    { id: 'volume', kind: 'knob', label: 'Volume', min: 0, max: 1, curve: 'square', default: 0.2 },
    { id: 'l', kind: 'jack', label: 'L', dir: 'in' },
    { id: 'r', kind: 'jack', label: 'R', dir: 'in', normal: 'l' },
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
};
