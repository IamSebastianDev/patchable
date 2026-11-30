import { grain } from '@grainular/grains';
import * as v from 'valibot';
import { type Preferences, PreferencesSchema } from '../storage/preferences-schema.js';
import { database } from './database.js';
import { resetting } from './reset-data.js';

const read = v.safeParse(PreferencesSchema, await database.get('state', 'preferences'));

export const preferences = grain<Preferences>(
  read.success ? read.output : { id: 'preferences', version: 1 },
);

preferences.subscribe((next) => {
  if (!resetting()) void database.put('state', next);
});

export const prefer = (change: Partial<Preferences>) =>
  preferences.update((current) => ({ ...current, ...change }));
