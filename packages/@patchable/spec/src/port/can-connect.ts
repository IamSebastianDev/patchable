import type { PortType } from './port-type.js';

/** The wiring rules as data: each source type lists what it may drive. */
const CONNECTIONS: Readonly<Record<PortType, readonly PortType[]>> = {
  sig: ['sig', 'param'],
  param: [],
  value: ['param', 'value'],
  enum: ['enum', 'view'],
  view: ['view'],
};

export const canConnect = (from: PortType, to: PortType) => CONNECTIONS[from].includes(to);
