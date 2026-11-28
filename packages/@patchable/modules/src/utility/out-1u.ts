import type { ModuleSpec } from '@patchable/spec';

/** To the speakers, in stereo: a lone left input is heard on both sides. */
export const out1u: ModuleSpec = {
  name: 'MK OUT 1U',
  description: 'Stereo output to the speakers.',
  label: 'OUT',
  category: 'Utility',
  hp: 8,
  height: '1u',
  color: 'graphite',
  controls: [
    {
      id: 'volume',
      kind: 'knob',
      x: 60,
      y: 36,
      min: 0,
      max: 1,
      default: 0.3,
      size: 28,
      curve: 'square',
    },
    { id: 'volume_name', kind: 'label', text: 'Level', x: 60, y: 56 },
    { id: 'l', kind: 'jack', dir: 'in', x: 24, y: 78 },
    { id: 'l_name', kind: 'label', text: 'L', x: 24, y: 101 },
    { id: 'r', kind: 'jack', dir: 'in', x: 96, y: 78, normal: 'l' },
    { id: 'r_name', kind: 'label', text: 'R', x: 96, y: 101 },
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
