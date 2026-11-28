import type { ModuleSpec } from './module-schema.js';

/**
 * Whether a module has anything to feed: a circuit, or LEDs. One of only jacks
 * and the like works as it is, with no cable to a supply.
 */
export const needsPower = ({ nodes, controls }: ModuleSpec) =>
  nodes.length > 0 || controls.some(({ kind }) => kind === 'led');
