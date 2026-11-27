import type { ModuleSpec } from '@patchable/spec';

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

/** What is in a rack, as plain data: which modules, and how they are cabled. */
export type RackPatch = {
  readonly modules: readonly { readonly id: string; readonly spec: ModuleSpec }[];
  readonly cables: readonly Cable[];
};
