export type Issue = {
  readonly severity: 'error' | 'warning';
  readonly code: IssueCode;
  /** Dot path into the spec, e.g. `wires.3`. */
  readonly path: string;
  readonly message: string;
};

/** Stable identifiers, so that tools and agents need not parse messages. */
export type IssueCode =
  | 'shape'
  | 'duplicate-id'
  | 'invalid-control'
  | 'invalid-normal'
  | 'unknown-node-type'
  | 'invalid-param'
  | 'unknown-endpoint'
  | 'wrong-direction'
  | 'incompatible-types'
  | 'incompatible-options'
  | 'duplicate-wire'
  | 'ambiguous-fan-in';
