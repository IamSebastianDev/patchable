import { grain } from '@grainular/grains';
import type { ModuleSpec } from '@patchable/spec';

type Options = {
  readonly spec: ModuleSpec;
  /** Where they stood before, by control id. */
  readonly kept?: Readonly<Record<string, number>> | undefined;
};

/**
 * A grain per knob, slider, switch and button, starting where it was kept or at its
 * default; a switch holds the number of its option. This is where the state of a
 * panel lives, whether or not any audio is running.
 */
export const createValues = ({ spec: { controls }, kept = {} }: Options) =>
  Object.fromEntries(
    controls.flatMap((control) => {
      if (control.kind === 'button') {
        const { id, mode, default: initial = false } = control;
        // Only a toggle stays where it was put.
        const held = mode === 'toggle' ? kept[id] : undefined;

        return [[id, grain(held ?? Number(initial))] as const];
      }

      if (control.kind === 'switch') {
        const { id, options, default: initial = options[0]! } = control;
        // It may have lost options since the value was kept.
        const value = Math.min(options.length - 1, kept[id] ?? options.indexOf(initial));

        return [[id, grain(value)] as const];
      }

      if (control.kind !== 'knob' && control.kind !== 'slider') return [];

      // The range may have changed since the value was kept.
      const { id, min, max, default: initial } = control;
      const value = Math.min(max, Math.max(min, kept[id] ?? initial));

      return [[id, grain(value)] as const];
    }),
  );
