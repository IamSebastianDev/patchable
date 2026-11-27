import { existingModules } from '@patchable/editor';
import { library } from './library.js';

/** The module a source stands for now, if there still is one. */
export const specOf = (source: string) =>
  existingModules.find((spec) => source === `builtin:${spec.name}`) ??
  library.modules().find(({ id }) => id === source)?.spec;

/** When a library module last changed; built-ins never do. */
export const changedAt = (source: string) =>
  library.modules().find(({ id }) => id === source)?.updatedAt ?? 0;
