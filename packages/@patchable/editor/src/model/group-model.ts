import type { WritableGrain } from '@grainular/grains';

/**
 * Parts, or nodes, that belong together. Whatever is in a group points at this
 * object, so that renaming it is one write. With nothing pointing at it, it is gone.
 */
export type GroupModel = { readonly name: WritableGrain<string> };
