import type { ModuleSpec } from '@patchable/spec';

/**
 * Every edit is a pure function from one spec to the next. That keeps editing
 * testable without a screen, and leaves undo as a matter of keeping the old one.
 */
export type Transform = (spec: ModuleSpec) => ModuleSpec;
