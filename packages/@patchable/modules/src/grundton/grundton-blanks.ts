import type { ModuleSpec } from '@patchable/spec';
import { grundtonPanel } from './grundton-panel.js';

/** The widths there are, in HP. */
const widths = [2, 4, 6, 8];

/** How often the light goes over and back, in Hz: once in twelve seconds. */
const DRIFT = 1 / 12;

/**
 * A panel with nothing to do, its overtones lit by a light that drifts from one
 * side to the other and back while there is power. A slow sine gives one lamp
 * what it takes from the other.
 */
const blank = (hp: number): ModuleSpec => ({
  name: `Grundton Blank ${hp}HP`,
  creator: 'Grundton',
  description: `A blank panel, ${hp} HP wide, to fill a gap.`,
  category: 'Utility',
  tags: ['blank', 'panel'],
  hp,
  color: 'graphite',
  finish: 'machined',
  // No name on it and nothing to rule off.
  controls: grundtonPanel({ hp, title: '', ruled: false }).filter(({ id }) => id !== 'title'),
  nodes: [
    { id: 'sway', type: 'oscillator', params: { type: 'sine', frequency: DRIFT } },
    { id: 'toward', type: 'gain', params: { gain: 0.5 } },
    { id: 'away', type: 'gain', params: { gain: -0.5 } },
    { id: 'half', type: 'constantSource', params: { offset: 0.5 } },
  ],
  wires: [
    ['sway.out', 'toward.in'],
    ['sway.out', 'away.in'],
    ['half.out', 'lamp_left'],
    ['toward.out', 'lamp_left'],
    ['half.out', 'lamp_right'],
    ['away.out', 'lamp_right'],
  ],
});

export const grundtonBlanks: readonly ModuleSpec[] = widths.map(blank);
