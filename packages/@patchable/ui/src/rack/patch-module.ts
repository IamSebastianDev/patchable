import type { ModuleSpec } from '@patchable/spec';

/** One module definition used by a patch, possibly more than once. */
export type PatchModule = {
  readonly source: string;
  readonly name: string;
  readonly count: number;
  readonly spec?: ModuleSpec | undefined;
  /** A published definition that can be explicitly added to the library. */
  readonly download?: string | undefined;
};
