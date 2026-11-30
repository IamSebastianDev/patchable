import { createSampleStore } from '@patchable/rack';
import * as v from 'valibot';
import { SampleSchema } from '../storage/sample-schema.js';
import { builtInSounds } from './built-in-sounds.js';
import { database } from './database.js';

/** The library of sounds, for the rack and the workshop alike. */
export const samples = createSampleStore({
  builtIn: builtInSounds,
  // A record that no longer fits is left where it is, and not offered.
  kept: database.all('samples').then((records) =>
    records.flatMap((record) => {
      const read = v.safeParse(SampleSchema, record);
      return read.success ? [read.output] : [];
    }),
  ),
  keep: (sample) => database.put('samples', sample),
  drop: (id) => database.remove('samples', id),
});

// A patch may be playing one of them at once.
await samples.ready;
