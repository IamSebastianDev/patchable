import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  play: ['Play', 'Plays the envelope while held.'],
  attack: ['Attack', 'Seconds to rise to the top.'],
  decay: ['Decay', 'Seconds to fall to the sustain level.'],
  sustain: ['Sustain', 'The level held while the gate stays on.'],
  release: ['Release', 'Seconds to die away after the gate ends.'],
  gate: ['Gate', 'Plays the envelope while on.'],
  out: ['Out', 'The envelope, to patch into a VCA or filter.'],
};

/**
 * A button to play, and the shape a note takes. A gate patched in plays it too.
 * Patch `out` into a VCA to hear it.
 */
export const envelope: ModuleSpec = withParts(parts)({
  name: 'Envelope',
  description: 'Envelope generator for shaping a signal over time.',
  label: 'ENV',
  category: 'Modulation',
  tags: ['envelope', 'adsr', 'eg'],
  hp: 8,
  controls: [
    { id: 'play', kind: 'button', x: 30, y: 72 },
    { id: 'lamp', kind: 'led', x: 90, y: 72 },
    {
      id: 'attack',
      kind: 'knob',
      min: 0.001,
      max: 5,
      curve: 'exp',
      default: 0.01,
      size: 32,
      x: 32,
      y: 138,
    },
    {
      id: 'decay',
      kind: 'knob',
      min: 0.001,
      max: 5,
      curve: 'exp',
      default: 0.2,
      size: 32,
      x: 88,
      y: 138,
    },
    { id: 'sustain', kind: 'knob', min: 0, max: 1, default: 0.5, size: 32, x: 32, y: 210 },
    {
      id: 'release',
      kind: 'knob',
      min: 0.001,
      max: 5,
      curve: 'exp',
      default: 0.3,
      size: 32,
      x: 88,
      y: 210,
    },
    { id: 'gate', kind: 'jack', dir: 'in', gate: true, x: 32, y: 336 },
    { id: 'out', kind: 'jack', dir: 'out', x: 88, y: 336 },
    { id: 'play_name', kind: 'label', text: 'Play', x: 30, y: 98 },
    { id: 'attack_name', kind: 'label', text: 'A', x: 32, y: 172 },
    { id: 'decay_name', kind: 'label', text: 'D', x: 88, y: 172 },
    { id: 'sustain_name', kind: 'label', text: 'S', x: 32, y: 244 },
    { id: 'release_name', kind: 'label', text: 'R', x: 88, y: 244 },
    { id: 'gate_name', kind: 'label', text: 'Gate', x: 32, y: 313 },
    { id: 'out_name', kind: 'label', text: 'Out', plate: true, x: 88, y: 313 },
  ],
  nodes: [{ id: 'env', type: 'envelope' }],
  wires: [
    ['play', 'env.gate'],
    ['gate', 'env.gate'],
    ['attack', 'env.attack'],
    ['decay', 'env.decay'],
    ['sustain', 'env.sustain'],
    ['release', 'env.release'],
    ['env.out', 'out'],
    ['env.out', 'lamp'],
  ],
});
