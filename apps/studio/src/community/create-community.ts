import { grain, readonly } from '@grainular/grains';
import { PatchCatalogSchema } from '@patchable/spec';
import * as v from 'valibot';
import type { Database } from '../storage/open-database.js';

type Options = {
  readonly database: Database;
  readonly origin: string;
};

/** A cached static catalog is useful offline and never connects to GitHub. */
export const createCommunity = ({ database, origin }: Options) => {
  const catalog = grain<v.InferOutput<typeof PatchCatalogSchema>>({ patches: [], modules: [] });
  const ready = database.get('state', 'patch-catalog').then((record) => {
    const read = v.safeParse(PatchCatalogSchema, record);
    if (read.success) catalog.set(read.output);
  });
  const load = async () => {
    await ready;
    const response = await fetch(new URL('/downloads/patches/index.json', origin), {
      credentials: 'omit',
    });
    if (!response.ok)
      throw new Error(
        'The community catalog could not be loaded. Local patches are still available.',
      );
    const next = v.parse(PatchCatalogSchema, await response.json());
    await database.put('state', { id: 'patch-catalog', ...next });
    catalog.set(next);
  };

  return { catalog: readonly(catalog), ready, load };
};
