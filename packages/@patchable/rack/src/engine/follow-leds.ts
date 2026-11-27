import type { WritableGrain } from '@grainular/grains';
import type { ModuleInstance } from '@patchable/runtime';
import { fade } from './fade.js';

type Options = {
  readonly modules: readonly {
    readonly id: string;
    readonly levels: Readonly<Record<string, WritableGrain<number>>>;
  }[];
  readonly instances: ReadonlyMap<string, ModuleInstance>;
  /** Calls back for as long as it is not stopped. */
  readonly repeat: (tick: () => void) => () => void;
};

/**
 * Reads every LED's signal into its grain, over and over. Returns the way to
 * stop, which puts them all out.
 */
export const followLeds = ({ modules, instances, repeat }: Options) => {
  const lamps = modules.flatMap(({ id, levels }) =>
    Object.entries(levels).map(([led, level]) => ({ module: instances.get(id)!, led, level })),
  );
  // Nothing to watch, nothing to run.
  if (lamps.length === 0) return () => undefined;

  const stop = repeat(() =>
    lamps.forEach(({ module, led, level }) => level.set(fade(level(), module.level(led)))),
  );

  return () => {
    stop();
    lamps.forEach(({ level }) => level.set(0));
  };
};
