import type { SavedPatch } from './patch-files.js';

export type PatchColumn = 'name' | 'modules';

/** One column and its direction; none keeps the order the patches arrive in. */
export type PatchSort = { readonly column: PatchColumn; readonly direction: 1 | -1 } | undefined;

const modulesOf = ({ rack }: SavedPatch) => rack?.modules.length ?? 0;

const compare = {
  name: (a, b) => a.name.localeCompare(b.name),
  modules: (a, b) => modulesOf(a) - modulesOf(b),
} satisfies Record<PatchColumn, (a: SavedPatch, b: SavedPatch) => number>;

/**
 * Favorites always stay on top. Without a sort the order is kept as it arrives,
 * which is how the samples are told: from simple to complex.
 */
export const sortPatches = (patches: readonly SavedPatch[], sort: PatchSort) =>
  patches.toSorted(
    (a, b) =>
      Number(!!b.favorite) - Number(!!a.favorite) ||
      (sort ? sort.direction * compare[sort.column](a, b) : 0),
  );
