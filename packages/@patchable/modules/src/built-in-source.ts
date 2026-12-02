import type { ModuleSpec } from '@patchable/spec';

/** Built-in sources stay distinct even where makers give modules the same name. */
export const builtInSource = (spec: ModuleSpec) => `builtin:${spec.id}`;
