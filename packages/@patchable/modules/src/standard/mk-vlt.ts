import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  level: ['Level', 'How much gets through with nothing at CV.'],
  in: ['In', 'The signal whose loudness is set.'],
  cv: ['CV', 'Added to Level: an envelope here shapes a note.'],
  out: ['Out', 'The signal at its new level.'],
};

/** A volume that voltage turns, with a light on its CV. */
export const mkVlt: ModuleSpec = withParts(parts)({
  name: 'MK VLT',
  creator: 'Make Krach',
  description: 'Voltage-controlled amplifier with a CV indicator.',
  label: 'MK VLT',
  category: 'Utility',
  tags: ['vca', 'amp'],
  hp: 6,
  controls: [
    {
      kind: 'knob',
      id: 'level',
      x: 45,
      y: 116,
      min: 0,
      max: 1,
      default: 0,
    },
    {
      kind: 'jack',
      id: 'in',
      x: 22.5,
      y: 333,
      dir: 'in',
    },
    {
      kind: 'jack',
      id: 'cv',
      x: 22.5,
      y: 274.5,
      dir: 'in',
    },
    {
      kind: 'jack',
      id: 'out',
      x: 63.5,
      y: 333,
      dir: 'out',
    },
    {
      kind: 'label',
      id: 'level_name',
      x: 45,
      y: 80,
      text: 'Level',
    },
    {
      kind: 'label',
      id: 'out_name',
      x: 63.5,
      y: 357,
      text: 'Out',
      plate: true,
    },
    {
      kind: 'label',
      id: 'in_name',
      x: 22.5,
      y: 357,
      text: 'In',
    },
    {
      kind: 'label',
      id: 'cv_name',
      x: 22.5,
      y: 300.5,
      text: 'CV',
    },
    {
      kind: 'led',
      id: 'led1',
      x: 45,
      y: 194.5,
      color: 'chalk',
    },
    {
      kind: 'decal',
      id: 'decal1',
      x: 45,
      y: 194.5,
      shape: 'cross',
      size: 204,
      color: 'rose',
      blend: 'overlay',
    },
  ],
  nodes: [
    {
      id: 'amp',
      type: 'gain',
      params: {
        gain: 0,
      },
    },
  ],
  wires: [
    ['in', 'amp.in'],
    ['level', 'amp.gain'],
    ['cv', 'amp.gain'],
    ['amp.out', 'out'],
    ['cv', 'led1'],
  ],
});
