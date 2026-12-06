import type { SavedPatch } from './patch-files.js';

/** Where a patch comes from: the user's own, the ones that ship, or the published ones. */
export type PatchSource = 'mine' | 'samples' | 'community';

/** Tells the three apart from what a patch already carries. */
export const sourceOf = ({ community, fixed }: SavedPatch): PatchSource => {
  if (community) return 'community';

  return fixed ? 'samples' : 'mine';
};
