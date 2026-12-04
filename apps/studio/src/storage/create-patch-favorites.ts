import { grain, readonly } from '@grainular/grains';
import * as v from 'valibot';
import type { Database } from './open-database.js';

const schema = v.object({ ids: v.array(v.string()) });

/** Favorites belong to the listener, including those on published patches. */
export const createPatchFavorites = (database: Database) => {
  const ids = grain<readonly string[]>([]);
  const ready = database.get('state', 'patch-favorites').then((record) => {
    const read = v.safeParse(schema, record);
    if (read.success) ids.set(read.output.ids);
  });
  const toggle = async (id: string) => {
    await ready;
    const next = ids().includes(id) ? ids().filter((other) => other !== id) : [...ids(), id];
    await database.put('state', { id: 'patch-favorites', ids: next } as { id: string });
    ids.set(next);
  };

  return { ids: readonly(ids), ready, toggle };
};
