/** A jack of one module in the rack. */
export type Plug = {
  readonly module: string;
  readonly jack: string;
};

/** A cable runs from an output jack to an input jack. */
export type Cable = {
  readonly from: Plug;
  readonly to: Plug;
};
