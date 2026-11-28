import type { Fault } from '@patchable/spec';

/** Code made ready for a processor, or why it cannot be. */
export type Prepared = {
  readonly code?: string;
  /** For code that sets up first, and returns what is then run. */
  readonly staged?: boolean;
  readonly fault?: Fault;
};
