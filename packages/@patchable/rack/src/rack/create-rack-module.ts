import { grain } from '@grainular/grains';
import type { Place } from '@patchable/spec';
import type { PatchModule } from '../patch/rack-patch.js';
import { createLevels } from './create-levels.js';
import type { SampleStore } from '@patchable/nodes/factories';
import { readSound } from '../samples/read-sound.js';
import { createViews } from './create-views.js';
import { createValues } from './create-values.js';

type Placed = PatchModule & { readonly at: Place };

/** A module as it sits in a rack: its spec, its place and the state of its panel. */
export const createRackModule = (placed: Placed, samples?: SampleStore) => {
  const { id, spec, source, values, choices: kept = {}, at } = placed;
  const choices = grain<Readonly<Record<string, string>>>(kept);

  /** Takes a sound file offered on a screen: it is kept, and picked there. */
  const offer = async (display: string, item: string, file: File) => {
    if (!samples) return;

    const added = await samples.add(await readSound(file));
    choices.update((all) => ({ ...all, [`${display}.${item}`]: added }));
  };

  return {
    id,
    spec,
    source,
    at: grain(at),
    values: createValues({ spec, kept: values }),
    choices,
    offer,
    levels: createLevels(spec),
    views: createViews(spec),
  };
};

export type RackModule = ReturnType<typeof createRackModule>;
