import type { CableLook } from './cable-look.js';

/** A jack of one module among several. */
export type Plug = {
  readonly module: string;
  readonly jack: string;
};

/** A cable runs from an output jack to an input jack. */
export type Cable = {
  readonly from: Plug;
  readonly to: Plug;
  /** Where it differs from the rack's usual cable. */
  readonly look?: { readonly [K in keyof CableLook]?: CableLook[K] | undefined } | undefined;
};
