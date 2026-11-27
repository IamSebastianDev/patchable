import type { ModuleSpec } from '../module/module-schema.js';
import { SUPPLY_DEFAULTS } from './supply-defaults.js';

/**
 * What makes a module power a rack: a `supply` node in its circuit. This reads
 * what that node gives, which controls switch it and which show its load, meters and LEDs alike.
 * Nothing for a module without one.
 */
export const supplyIn = ({ nodes, wires }: ModuleSpec) => {
  const node = nodes.find(({ type }) => type === 'supply');
  if (!node) return undefined;

  const { id, params = {} } = node;
  const { capacity = SUPPLY_DEFAULTS.capacity, headers = SUPPLY_DEFAULTS.headers } = params;

  return {
    capacity: Number(capacity),
    headers: Number(headers),
    switches: wires.filter(([, to]) => to === `${id}.on`).map(([from]) => from),
    readouts: wires.filter(([from]) => from === `${id}.load`).map(([, to]) => to),
  };
};
