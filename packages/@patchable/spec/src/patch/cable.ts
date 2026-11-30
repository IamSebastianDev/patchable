import type { Color } from '../look/colors.js';

/** A jack of one module among several. */
export type Plug = {
  readonly module: string;
  readonly jack: string;
};

/** A cable runs from an output jack to an input jack. */
export type Cable = {
  readonly from: Plug;
  readonly to: Plug;
  /** Where it differs from the rack's usual colour. */
  readonly color?: Color | undefined;
  /** How much of it is seen, up to 1, where it differs from the rack's usual. */
  readonly opacity?: number | undefined;
};
