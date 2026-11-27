import type { ModuleSpec } from '@patchable/spec';

export const printSpec = (spec: ModuleSpec) => JSON.stringify(spec, null, 2);
