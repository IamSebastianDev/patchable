import type { ModuleSpec } from '@patchable/spec';
import { builtInSource } from '@patchable/modules';

type Mounted = {
  readonly id: string;
  readonly spec: ModuleSpec;
  /** Where its knobs and switches stand, where not at their defaults. */
  readonly values?: Readonly<Record<string, number>>;
};

/**
 * A built-in module of a patch that comes with the app. Where it sits is laid
 * out with the rest of its row, by `lay`.
 */
export const mounted = ({ id, spec, values = {} }: Mounted) => ({
  id,
  spec,
  source: builtInSource(spec),
  values,
});
