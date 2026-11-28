import { grain, type Grain } from '@grainular/grains';
import type { ModuleSpec } from '@patchable/spec';
import type { ControlHost } from './control-host.js';

/**
 * Binds a module as written, and answers for its lamps: which LEDs sit inside a
 * part, and what each part's is, as lit as `glow` has it.
 */
export const lampsOf = (
  { controls }: Pick<ModuleSpec, 'controls'>,
  glow: (led: string) => Grain<number>,
): Required<Pick<ControlHost, 'lamp' | 'inside'>> => {
  const taken = new Set(
    controls.flatMap((control) => ('lamp' in control && control.lamp ? [control.lamp] : [])),
  );

  return {
    inside: ({ id }) => taken.has(id()),
    lamp: ({ lamp }) => {
      const found = controls.find((control) => control.id === lamp() && control.kind === 'led');
      if (found?.kind !== 'led') return undefined;

      return { glow: glow(found.id), color: grain(found.color) };
    },
  };
};
