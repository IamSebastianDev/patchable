import type { ModuleSpec } from '@patchable/spec';
import { grundtonPanel } from './grundton-panel.js';

/** The widths there are, in HP. */
const widths = [2, 4, 6, 8];

/**
 * A panel with nothing to do: its overtones printed plain white. With no lamp
 * behind them and no circuit, it takes no power and no header.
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
  // No name on it, nothing to rule off, and no lamps.
  controls: grundtonPanel({ hp, title: '', ruled: false }).filter(
    ({ id, kind }) => id !== 'title' && kind !== 'led',
  ),
  nodes: [],
  wires: [],
});

export const grundtonBlanks: readonly ModuleSpec[] = widths.map(blank);
