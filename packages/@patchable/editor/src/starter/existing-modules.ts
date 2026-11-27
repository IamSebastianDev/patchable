import { envelope, limiter, oscillator, output, supplies, vca } from '@patchable/modules';
import type { ModuleSpec } from '@patchable/spec';

/** Modules there are, to start a new one from. */
export const existingModules: readonly ModuleSpec[] = [
  oscillator,
  envelope,
  vca,
  limiter,
  output,
  ...supplies,
];
