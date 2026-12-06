import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { oneUJacks, rows } from '../one-u-jacks.js';

const parts: PartTexts = {
  volume: ['Level', 'How loud it reaches the speakers.'],
  l: ['Left', 'Audio for the left side. Heard on both while Right is unpatched.'],
  r: ['Right', 'Audio for the right side.'],
};

/**
 * To the speakers, in stereo: a lone left input is heard on both sides. What is
 * too loud is held back, as Grundton Out does it.
 */
export const oneUOut: ModuleSpec = withParts(parts)({
  id: '1U:OUT',
  name: 'OUT',
  manual: `## Getting started

Patch audio to **Left** and, for stereo, **Right**. With Right unpatched, Left is heard on both sides.

Bring **Level** up gradually. The output includes limiting.`,
  creator: '1U',
  description: 'Stereo output to the speakers, with a limiter.',
  label: 'OUT',
  category: 'Utilities',
  tags: ['output', 'speakers'],
  hp: 8,
  height: '1u',
  color: 'chalk',
  finish: 'machined',
  controls: [
    {
      kind: 'knob',
      id: 'volume',
      x: 60,
      y: rows.top,
      min: 0,
      max: 1,
      default: 0.3,
      size: 28,
      curve: 'square',
    },
    ...oneUJacks([
      { id: 'l', dir: 'in', text: 'L', x: 28 },
      { id: 'r', dir: 'in', text: 'R', x: 92, normal: 'l' },
    ]),
  ],
  nodes: [
    { id: 'stereo', type: 'channelMerger' },
    { id: 'amp', type: 'gain' },
    { id: 'limit', type: 'limiter' },
    { id: 'speakers', type: 'destination' },
  ],
  wires: [
    ['l', 'stereo.left'],
    ['r', 'stereo.right'],
    ['stereo.out', 'amp.in'],
    ['volume', 'amp.gain'],
    ['amp.out', 'limit.in'],
    ['limit.out', 'speakers.in'],
  ],
});
