import { grain } from '@grainular/grains';
import { changedAt, specOf } from './spec-of.js';
import { working } from './working.js';

// Changed in the library since the rack was last looked at.
const since = Object.entries(working?.seen ?? {})
  .filter(([source, seen]) => changedAt(source) > seen)
  .flatMap(([source]) => specOf(source)?.name ?? []);

/** Names of modules in the rack that have changed, until the user is told. */
export const changed = grain<readonly string[]>(since);
