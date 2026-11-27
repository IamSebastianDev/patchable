import type { Cable, ModuleSpec } from '@patchable/spec';

/** What is in a rack, as plain data: which modules, and how they are cabled. */
export type RackPatch = {
  readonly modules: readonly { readonly id: string; readonly spec: ModuleSpec }[];
  readonly cables: readonly Cable[];
};
