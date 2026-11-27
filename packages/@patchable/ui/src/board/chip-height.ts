import type { NodeModel } from '@patchable/editor';
import { CHIP } from './board-size.js';

/** Inputs and outputs run down two columns, so the taller one sets the height. */
export const chipHeight = ({ ports }: NodeModel) => {
  const sources = Object.values(ports).filter(({ role }) => role === 'source').length;
  const targets = Object.values(ports).length - sources;

  return CHIP.header + Math.max(sources, targets, 1) * CHIP.row + 4;
};
