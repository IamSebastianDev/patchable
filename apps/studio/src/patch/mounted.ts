import type { ModuleSpec } from '@patchable/spec';
import { builtInSource } from '@patchable/modules';

type Mounted = {
  readonly id: string;
  readonly spec: ModuleSpec;
  /** How far along its row, in HP. */
  readonly x: number;
  readonly row?: number;
  /** Where its knobs and switches stand, where not at their defaults. */
  readonly values?: Readonly<Record<string, number>>;
};

/** A built-in module of a patch that comes with the app. */
export const mounted = ({ id, spec, x, row = 0, values = {} }: Mounted) => ({
  id,
  spec,
  source: builtInSource(spec),
  at: { row, x },
  values,
});
