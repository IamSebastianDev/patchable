import type { Grain, WritableGrain } from '@grainular/grains';
import { instantiate, type ModuleInstance } from '@patchable/runtime';
import type { Cable } from '@patchable/spec';
import { followCables } from './follow-cables.js';
import { followLeds } from './follow-leds.js';

type EngineModule = {
  readonly id: string;
  readonly spec: unknown;
  readonly values: Readonly<Record<string, WritableGrain<number>>>;
  readonly levels: Readonly<Record<string, WritableGrain<number>>>;
};

type Options = {
  readonly modules: Grain<readonly EngineModule[]>;
  readonly cables: Grain<readonly Cable[]>;
  readonly context: BaseAudioContext;
  readonly repeat: (tick: () => void) => () => void;
};

/** A running module, and the way to take it down again. */
const build = ({ spec, values }: EngineModule, context: BaseAudioContext) => {
  const instance = instantiate(spec, context);

  const subscriptions = Object.entries(values).map(([control, value]) => {
    instance.set(control, value());

    return value.subscribe((next) => instance.set(control, next));
  });

  const dispose = () => {
    subscriptions.forEach((unsubscribe) => unsubscribe());
    instance.dispose();
  };

  return { instance, dispose };
};

/**
 * Builds the audio for a rack and keeps it following the rack's modules, values
 * and cables. The engine only listens: changing the rack is nothing but setting
 * its grains. Returns the way to take it all down again.
 */
export const startEngine = ({ modules, cables, context, repeat }: Options) => {
  const running = new Map<string, ReturnType<typeof build>>();
  const instances = new Map<string, ModuleInstance>();

  // Only what differs is built or taken down: the rest keeps sounding.
  const syncModules = (list: readonly EngineModule[]) => {
    const wanted = new Set(list.map(({ id }) => id));

    [...running]
      .filter(([id]) => !wanted.has(id))
      .forEach(([id, { dispose }]) => {
        dispose();
        running.delete(id);
        instances.delete(id);
      });

    list
      .filter(({ id }) => !running.has(id))
      .forEach((module) => {
        const built = build(module, context);
        running.set(module.id, built);
        instances.set(module.id, built.instance);
      });
  };
  syncModules(modules());

  const syncCables = followCables(instances);
  syncCables(cables());

  const subscriptions = [modules.subscribe(syncModules), cables.subscribe(syncCables)];
  const unfollow = followLeds({ modules, instances, repeat });

  return () => {
    unfollow();
    subscriptions.forEach((unsubscribe) => unsubscribe());
    running.forEach(({ dispose }) => dispose());
  };
};
