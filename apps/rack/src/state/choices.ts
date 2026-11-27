import { existingModules } from '@patchable/editor';
import { derived } from '@grainular/grains';
import { library } from './library.js';

/** The built-in modules, then yours. A built-in is known by its name. */
export const choices = derived(library.modules, (saved) => [
  ...existingModules.map((spec) => ({ source: `builtin:${spec.name}`, spec, custom: false })),
  ...saved.map(({ id, spec }) => ({ source: id, spec, custom: true })),
]);
