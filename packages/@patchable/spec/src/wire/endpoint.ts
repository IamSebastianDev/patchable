import type { PortType } from '../port/port-type.js';

export type Endpoint = {
  /** A source drives wires, a target receives them. */
  readonly role: 'source' | 'target';
  readonly type: PortType;
  /** A value that a signal may be added to. */
  readonly cv?: boolean | undefined;
};
