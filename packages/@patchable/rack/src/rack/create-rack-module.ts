import type { PatchModule } from '../patch/rack-patch.js';
import { createLevels } from './create-levels.js';
import { createValues } from './create-values.js';

/** A module as it sits in a rack: its spec, with the state of its panel. */
export const createRackModule = ({ id, spec, source, values }: PatchModule) => ({
  id,
  spec,
  source,
  values: createValues({ spec, kept: values }),
  levels: createLevels(spec),
});

export type RackModule = ReturnType<typeof createRackModule>;
