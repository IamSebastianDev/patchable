import { grain } from '@grainular/grains';
import type { ModuleSpec } from '@patchable/spec';

/** A grain per LED: how lit it is, from 0 to 1. Dark until there is audio. */
export const createLevels = ({ controls }: ModuleSpec) =>
  Object.fromEntries(
    controls.flatMap((control) =>
      control.kind === 'led' ? [[control.id, grain(0)] as const] : [],
    ),
  );
