import { oscillator, output } from '@patchable/modules';
import type { ModuleSpec } from '@patchable/spec';

/** What a new draft can start from. */
export const library: Readonly<Record<string, ModuleSpec>> = {
  blank: { name: 'Untitled', title: 'NEW', hp: 6, controls: [], nodes: [], wires: [] },
  oscillator,
  output,
};
