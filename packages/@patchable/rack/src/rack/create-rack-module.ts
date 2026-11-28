import { grain } from '@grainular/grains';
import type { Place } from '@patchable/spec';
import type { PatchModule } from '../patch/rack-patch.js';
import { createLevels } from './create-levels.js';
import { createTraces } from './create-traces.js';
import { createValues } from './create-values.js';

type Placed = PatchModule & { readonly at: Place };

/** A module as it sits in a rack: its spec, its place and the state of its panel. */
export const createRackModule = ({ id, spec, source, values, at }: Placed) => ({
  id,
  spec,
  source,
  at: grain(at),
  values: createValues({ spec, kept: values }),
  levels: createLevels(spec),
  traces: createTraces(spec),
});

export type RackModule = ReturnType<typeof createRackModule>;
