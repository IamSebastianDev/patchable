import type { WritableGrain } from '@grainular/grains';
import type { Cable, ModuleSpec } from '@patchable/spec';

/** What is in a rack, as plain data: which modules, and how they are cabled. */
export type RackPatch = {
  readonly modules: readonly {
    readonly id: string;
    readonly spec: ModuleSpec;
    /** Knob grains to use instead of new ones, when someone else turns them. */
    readonly values?: Readonly<Record<string, WritableGrain<number>>>;
  }[];
  readonly cables: readonly Cable[];
};
