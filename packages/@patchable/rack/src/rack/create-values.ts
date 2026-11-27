import { grain } from '@grainular/grains';
import type { ModuleSpec } from '@patchable/spec';

/**
 * A grain per knob and slider, starting at its default. This is where the state
 * of a panel lives, whether or not any audio is running.
 */
export const createValues = ({ controls }: ModuleSpec) =>
  Object.fromEntries(
    controls.flatMap((control) =>
      control.kind === 'knob' || control.kind === 'slider'
        ? [[control.id, grain(control.default)] as const]
        : [],
    ),
  );
