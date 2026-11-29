import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  volume: ['Volume', 'How loud it reaches the speakers.'],
  l: ['Left', 'Audio for the left side. Heard on both while Right is unpatched.'],
  r: ['Right', 'Audio for the right side.'],
};

/** The way to the speakers, metered and limited. */
export const mkLoud: ModuleSpec = withParts(parts)({
  name: 'MK LOUD',
  creator: 'Make Krach',
  description: 'Speaker output with metering and limiting.',
  label: 'MK LOUD',
  category: 'Utility',
  hp: 6,
  finish: 'machined',
  controls: [
    {
      kind: 'knob',
      id: 'volume',
      x: 45,
      y: 72.5,
      min: 0,
      max: 1,
      default: 0.2,
      curve: 'square',
    },
    {
      kind: 'jack',
      id: 'l',
      x: 45,
      y: 266,
      dir: 'in',
    },
    {
      kind: 'jack',
      id: 'r',
      x: 45,
      y: 326,
      dir: 'in',
      normal: 'l',
    },
    {
      kind: 'label',
      id: 'volume_name',
      x: 45,
      y: 117.5,
      text: 'Volume',
    },
    {
      kind: 'label',
      id: 'l_name',
      x: 45,
      y: 291,
      text: 'L',
      plate: true,
    },
    {
      kind: 'label',
      id: 'r_name',
      x: 45,
      y: 351.5,
      text: 'R',
      plate: true,
    },
    {
      kind: 'decal',
      id: 'decal1',
      x: 60,
      y: 266,
      shape: 'arcs',
      size: 232,
      color: 'mustard',
      blend: 'overlay',
    },
    {
      kind: 'meter',
      id: 'meter1',
      x: 45,
      y: 185.5,
      style: 'segmented',
    },
  ],
  nodes: [
    {
      id: 'stereo',
      type: 'channelMerger',
    },
    {
      id: 'amp',
      type: 'gain',
    },
    {
      id: 'speakers',
      type: 'destination',
      x: 156,
      y: 306,
    },
    {
      id: 'limiter1',
      type: 'limiter',
    },
  ],
  wires: [
    ['l', 'stereo.left'],
    ['r', 'stereo.right'],
    ['stereo.out', 'amp.in'],
    ['volume', 'amp.gain'],
    ['amp.out', 'meter1'],
    ['amp.out', 'limiter1.in'],
    ['limiter1.out', 'speakers.in'],
  ],
});
