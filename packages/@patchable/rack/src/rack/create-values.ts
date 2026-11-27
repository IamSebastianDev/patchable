import { grain } from '@grainular/grains';
import type { ModuleSpec } from '@patchable/spec';

type Options = {
  readonly spec: ModuleSpec;
  /** Where they stood before, by control id. */
  readonly kept?: Readonly<Record<string, number>> | undefined;
};

/**
 * A grain per knob and slider, starting where it was kept or at its default. This
 * is where the state of a panel lives, whether or not any audio is running.
 */
export const createValues = ({ spec: { controls }, kept = {} }: Options) =>
  Object.fromEntries(
    controls.flatMap((control) => {
      if (control.kind !== 'knob' && control.kind !== 'slider') return [];

      // The range may have changed since the value was kept.
      const { id, min, max, default: initial } = control;
      const value = Math.min(max, Math.max(min, kept[id] ?? initial));

      return [[id, grain(value)] as const];
    }),
  );
