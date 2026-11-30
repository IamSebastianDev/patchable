import { createModel, toSpec } from '@patchable/editor';
import { manifests } from '@patchable/nodes';
import type { ModuleSpec } from '@patchable/spec';

/** Property order says nothing about a definition; array order still matters. */
const ordered = (_key: string, value: unknown) => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return value;

  return Object.fromEntries(Object.entries(value).toSorted(([a], [b]) => a.localeCompare(b)));
};

/** Compare what the Workshop saves, including its treatment of empty optional fields. */
export const moduleDefinition = (spec: ModuleSpec) => {
  const saved = toSpec(createModel({ spec, manifests }));

  return JSON.stringify(saved, ordered);
};
