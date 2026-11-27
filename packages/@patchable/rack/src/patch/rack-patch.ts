import type { ModuleSpec } from '@patchable/spec';

/** A jack of one module in the rack. */
type Plug = {
  readonly module: string;
  readonly jack: string;
};

/** What is in a rack, as plain data: which modules, and how they are cabled. */
export type RackPatch = {
  readonly modules: readonly { readonly id: string; readonly spec: ModuleSpec }[];
  readonly cables: readonly { readonly from: Plug; readonly to: Plug }[];
};
