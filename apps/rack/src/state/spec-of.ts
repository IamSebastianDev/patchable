import { existingModules } from '@patchable/editor';
import { folder } from './folder.js';
import { library } from './library.js';

/** What there is of your own: the library's modules, and the folder's. */
const own = () => [...library.modules(), ...(folder.linked()?.modules ?? [])];

/** The module a source stands for now, if there still is one. */
export const specOf = (source: string) =>
  existingModules.find((spec) => source === `builtin:${spec.name}`) ??
  own().find(({ id }) => id === source)?.spec;

/** When a module of your own last changed; built-ins never do. */
export const changedAt = (source: string) => own().find(({ id }) => id === source)?.updatedAt ?? 0;
