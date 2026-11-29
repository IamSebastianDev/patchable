import { existingModules } from '@patchable/editor';
import { combined, derived } from '@grainular/grains';
import { folder } from './folder.js';
import { library } from './library.js';

/** The built-in modules, then yours, then the folder's. A built-in is known by its name. */
export const choices = derived(combined([library.modules, folder.linked]), ([saved, linked]) => [
  ...existingModules.map((spec) => ({ source: `builtin:${spec.name}`, spec, custom: false })),
  ...saved.map(({ id, spec }) => ({ source: id, spec, custom: true })),
  ...(linked?.modules ?? []).map(({ id, spec }) => ({
    source: id,
    spec,
    custom: true,
    linked: true,
  })),
]);
