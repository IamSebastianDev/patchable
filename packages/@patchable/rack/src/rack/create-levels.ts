import { grain } from '@grainular/grains';
import type { ModuleSpec } from '@patchable/spec';

/** A grain per LED and meter: its level, from 0 to 1. Nothing until there is audio. */
export const createLevels = ({ controls }: ModuleSpec) =>
  Object.fromEntries(
    controls.flatMap((control) =>
      control.kind === 'led' || control.kind === 'meter' ? [[control.id, grain(0)] as const] : [],
    ),
  );
