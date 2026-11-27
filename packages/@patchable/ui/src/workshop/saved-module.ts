import type { ModuleSpec } from '@patchable/spec';

/** A module that is kept somewhere, under an id. */
export type SavedModule = {
  readonly id: string;
  readonly spec: ModuleSpec;
};
