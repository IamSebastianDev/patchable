import { derived } from '@grainular/grains';
import { builtIns } from './built-ins.js';
import { library } from './library.js';

/** The built-in modules, then yours. A built-in is known by its name. */
export const choices = derived(library.modules, (saved) => [
  ...builtIns.map((spec) => ({ source: `builtin:${spec.name}`, spec, custom: false })),
  ...saved.map(({ id, spec }) => ({ source: id, spec, custom: true })),
]);
