import { combined } from '@grainular/grains';
import { database } from './database.js';
import { rack } from './rack.js';
import { resetting } from './reset-data.js';
import { session } from './session.js';
import { changedAt } from './spec-of.js';
import { toKept } from './to-kept.js';

/** How long things have to be still before they are written. */
const PAUSE = 250;

const write = () => {
  // Nothing is to be written back into what has just been cleared.
  if (resetting()) return;

  const kept = toKept(rack.patch());
  const { patch, from, saved } = session();
  const seen = Object.fromEntries(kept.modules.map(({ source }) => [source, changedAt(source)]));

  void database.put('state', {
    id: 'rack',
    version: 1,
    rack: kept,
    saved,
    seen,
    ...(patch !== undefined && { patch }),
    ...(from !== undefined && { from }),
  } as { id: string });
};

/** Keeps the rack as it is being worked on, so that a reload brings it back. */
export const autosave = () => {
  let pending: number | undefined;

  const soon = () => {
    clearTimeout(pending);
    pending = window.setTimeout(write, PAUSE);
  };

  return combined([rack.patch, session]).subscribe(soon);
};
