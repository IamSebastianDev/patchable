import type { Grain, WritableGrain } from '@grainular/grains';
import type { ModuleInstance } from '@patchable/runtime';
import { fade } from './fade.js';

type Options = {
  readonly modules: Grain<
    readonly {
      readonly id: string;
      readonly levels: Readonly<Record<string, WritableGrain<number>>>;
    }[]
  >;
  readonly instances: ReadonlyMap<string, ModuleInstance>;
  /** Calls back for as long as it is not stopped. */
  readonly repeat: (tick: () => void) => () => void;
};

/**
 * Reads every LED's signal into its grain, over and over, whichever modules there
 * are at the time. Returns the way to stop, which puts them all out.
 */
export const followLeds = ({ modules, instances, repeat }: Options) => {
  const lamps = () =>
    modules().flatMap(({ id, levels }) =>
      Object.entries(levels).map(([led, level]) => ({ id, led, level })),
    );

  const stop = repeat(() =>
    lamps().forEach(({ id, led, level }) => {
      const module = instances.get(id);
      if (module) level.set(fade(level(), module.level(led)));
    }),
  );

  return () => {
    stop();
    lamps().forEach(({ level }) => level.set(0));
  };
};
