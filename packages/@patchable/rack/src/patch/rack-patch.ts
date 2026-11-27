import type { Cable, ModuleSpec, ScrewHead } from '@patchable/spec';

/** One module in a rack, as plain data. */
export type PatchModule = {
  /** Its own in this rack: cables name it. */
  readonly id: string;
  readonly spec: ModuleSpec;
  /** Where the spec came from, for whoever keeps specs. */
  readonly source?: string;
  /** Where its knobs and sliders stand, where not at their defaults. */
  readonly values?: Readonly<Record<string, number>>;
};

/** What is in a rack, as plain data: which modules, how they are cabled and screwed in. */
export type RackPatch = {
  readonly modules: readonly PatchModule[];
  readonly cables: readonly Cable[];
  readonly screws?: ScrewHead;
};
