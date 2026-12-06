import type { ModuleSpec } from '@patchable/spec';
import { grundtonPanel } from '../grundton-panel.js';

/** The widths there are, in HP. */
const widths = [4, 6, 8];

/**
 * A panel with nothing to do. With no lamp and no circuit it takes no power and
 * no header, so its overtones are printed in the cream that the lit ones show.
 */
const blank = (hp: number): ModuleSpec => ({
  id: `Grundton:Blank ${hp}HP`,
  name: `Blank ${hp}HP`,
  manual: `## Getting started

Place this blank in an unused space to fill a gap in the rack.

It has no inputs, outputs, or power requirements.`,
  creator: 'Grundton',
  description: `A blank panel, ${hp} HP wide, to fill a gap.`,
  category: 'Utilities',
  tags: ['blank', 'panel'],
  hp,
  color: 'graphite',
  finish: 'machined',
  // No name on it, nothing to rule off, and no lamps.
  controls: grundtonPanel({ hp, title: '', ruled: false })
    .filter(({ id, kind }) => id !== 'title' && kind !== 'led')
    .map((control) =>
      control.id === 'overtones' ? Object.assign({}, control, { color: 'bone' }) : control,
    ),
  nodes: [],
  wires: [],
});

export const grundtonBlanks: readonly ModuleSpec[] = widths.map(blank);
