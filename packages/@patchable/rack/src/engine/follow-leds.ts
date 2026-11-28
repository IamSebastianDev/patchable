import type { Grain, WritableGrain } from '@grainular/grains';
import type { ScopeFrame } from '@patchable/nodes';
import type { ModuleInstance } from '@patchable/runtime';
import { fade } from './fade.js';

type Options = {
  readonly modules: Grain<
    readonly {
      readonly id: string;
      readonly levels: Readonly<Record<string, WritableGrain<number>>>;
      readonly traces?: Readonly<Record<string, WritableGrain<ScopeFrame | undefined>>>;
    }[]
  >;
  readonly instances: ReadonlyMap<string, ModuleInstance>;
  /** Calls back for as long as it is not stopped. */
  readonly repeat: (tick: () => void) => () => void;
};

/**
 * Reads every LED's signal, and what every screen is to draw, into its grain, over
 * and over, whichever modules there are at the time. Returns the way to stop,
 * which puts them all out.
 */
export const followLeds = ({ modules, instances, repeat }: Options) => {
  const lamps = () =>
    modules().flatMap(({ id, levels }) =>
      Object.entries(levels).map(([led, level]) => ({ id, led, level })),
    );

  const screens = () =>
    modules().flatMap(({ id, traces = {} }) =>
      Object.entries(traces).map(([screen, frame]) => ({ id, screen, frame })),
    );

  const stop = repeat(() => {
    lamps().forEach(({ id, led, level }) => {
      const module = instances.get(id);
      if (module) level.set(fade(level(), module.level(led)));
    });
    // The same look again changes nothing.
    screens().forEach(({ id, screen, frame }) => {
      const seen = instances.get(id)?.trace(screen);
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      if (seen) frame.set(seen as ScopeFrame);
    });
  });

  return () => {
    stop();
    lamps().forEach(({ level }) => level.set(0));
    screens().forEach(({ frame }) => frame.set(undefined));
  };
};
