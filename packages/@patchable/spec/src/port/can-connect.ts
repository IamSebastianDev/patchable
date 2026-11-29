import type { PortType } from './port-type.js';

/**
 * The wiring rules as data: each source type lists what it may drive. An `enum`
 * drives a `value` with the number of the position it stands on, from 0.
 */
const CONNECTIONS: Readonly<Record<PortType, readonly PortType[]>> = {
  sig: ['sig', 'param'],
  param: [],
  value: ['param', 'value'],
  enum: ['enum', 'value', 'view'],
  view: ['view'],
  sound: ['sound'],
};

export const canConnect = (from: PortType, to: PortType, takesCv = false) =>
  CONNECTIONS[from].includes(to) || (takesCv && from === 'sig' && to === 'value');
