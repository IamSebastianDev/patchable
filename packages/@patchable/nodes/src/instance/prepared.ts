import type { Fault } from '@patchable/spec';

/** Code made ready for a processor, or why it cannot be. */
export type Prepared = {
  readonly code?: string;
  readonly fault?: Fault;
};
