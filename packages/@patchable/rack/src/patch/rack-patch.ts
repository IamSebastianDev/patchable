import type { Cable, ModuleSpec, ScrewHead } from '@patchable/spec';

/** What is in a rack, as plain data: which modules, how they are cabled and screwed in. */
export type RackPatch = {
  readonly modules: readonly { readonly id: string; readonly spec: ModuleSpec }[];
  readonly cables: readonly Cable[];
  readonly screws?: ScrewHead;
};
