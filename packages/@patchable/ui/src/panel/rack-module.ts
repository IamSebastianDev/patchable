import type { WritableGrain } from '@grainular/grains';
import type { ModuleSpec } from '@patchable/spec';

/** What the UI needs to know about a module in a rack. */
export type RackModule = {
  readonly id: string;
  readonly spec: ModuleSpec;
  readonly values: Readonly<Record<string, WritableGrain<number>>>;
};
