import type { ModuleSpec } from '../module/module-schema.js';
import { error } from './error.js';

/** Controls and nodes are separate namespaces, each unique within itself. */
export const checkUniqueIds = ({ controls, nodes }: ModuleSpec) =>
  Object.entries({ controls, nodes }).flatMap(([list, items]) => {
    const ids = items.map(({ id }) => id);

    return ids.flatMap((id, index) =>
      ids.indexOf(id) < index
        ? [error('duplicate-id', `${list}.${index}.id`, `Id "${id}" is used twice.`)]
        : [],
    );
  });
