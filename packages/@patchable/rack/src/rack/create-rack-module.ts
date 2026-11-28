import { grain } from '@grainular/grains';
import type { Place } from '@patchable/spec';
import type { PatchModule } from '../patch/rack-patch.js';
import { createLevels } from './create-levels.js';
import { createViews } from './create-views.js';
import { createValues } from './create-values.js';

type Placed = PatchModule & { readonly at: Place };

/** A module as it sits in a rack: its spec, its place and the state of its panel. */
export const createRackModule = ({ id, spec, source, values, choices = {}, at }: Placed) => ({
  id,
  spec,
  source,
  at: grain(at),
  values: createValues({ spec, kept: values }),
  choices: grain<Readonly<Record<string, string>>>(choices),
  levels: createLevels(spec),
  views: createViews(spec),
});

export type RackModule = ReturnType<typeof createRackModule>;
