import type { Wiring } from '@patchable/spec';

const isList = (wired: Wiring | readonly string[]): wired is readonly string[] =>
  Array.isArray(wired);

/**
 * Reads the wiring of a patch. One written when a rack had a single supply lists
 * its headers alone, which belong to the first there is.
 */
export const toWiring = (wired: Wiring | readonly string[] | undefined, first?: string): Wiring => {
  if (!wired) return {};
  if (!isList(wired)) return wired;

  return first === undefined ? {} : { [first]: wired };
};
