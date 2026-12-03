import { combined, grain } from '@grainular/grains';
import * as v from 'valibot';
import { PreferencesSchema } from '../storage/preferences-schema.js';
import { database } from './database.js';
import { resetting } from './reset-data.js';

const record = { id: 'preferences', version: 1 } as const;
const read = v.safeParse(PreferencesSchema, await database.get('state', record.id));
const kept = read.success ? read.output : v.parse(PreferencesSchema, record);

/**
 * What is remembered, each on its own, so that only what has changed says so.
 * They are kept together, in one record.
 */
export const preferences = {
  editing: grain(kept.editing),
  theme: grain(kept.theme),
  night: grain(kept.night),
  performanceMode: grain(kept.performanceMode),
  tooltips: grain(kept.tooltips),
  hoverOverlays: grain(kept.hoverOverlays),
  volume: grain(kept.volume),
  legend: grain(kept.legend),
  folded: grain(kept.folded),
  heard: grain(kept.heard),
  warned: grain(kept.warned),
};

combined(Object.values(preferences)).subscribe(() => {
  if (resetting()) return;

  const values = Object.entries(preferences).map(([name, held]) => [name, held()]);
  void database.put('state', { ...record, ...Object.fromEntries(values) });
});
