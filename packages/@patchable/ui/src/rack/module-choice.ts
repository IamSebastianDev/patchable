import type { ModuleSpec } from '@patchable/spec';

/** A module that can be put in the rack. */
export type ModuleChoice = {
  /** Whoever offers it knows it by this. */
  readonly source: string;
  readonly spec: ModuleSpec;
  /** One of the user's own, rather than built in. */
  readonly custom: boolean;
  /** Read from a folder, which is where it is changed and deleted. */
  readonly linked?: boolean;
};
