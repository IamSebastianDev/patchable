import { grain, readonly } from '@grainular/grains';
import { database } from './database.js';

const started = grain(false);

/** Set once everything is being thrown away, so that nothing writes it back. */
export const resetting = readonly(started);

// The router takes every way to another page as a change of view. After a reset
// the page has to be loaded anew, so that one it is not to hear of. Listening
// from here on, before the router does, is what puts this first.
navigation.addEventListener('navigate', (event) => {
  if (started()) event.stopImmediatePropagation();
});

/** Forgets every saved module, patch and preference, and starts as a first visit. */
export const resetData = async () => {
  started.set(true);
  await database.clear();
  location.assign('/');
};
