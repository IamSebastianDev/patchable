import { instantiate } from '@patchable/runtime';
import type { Grain, WritableGrain } from '@grainular/grains';
import type { Cable } from '@patchable/spec';
import { followCables } from './follow-cables.js';
import { followLeds } from './follow-leds.js';

type Options = {
  readonly modules: readonly {
    readonly id: string;
    readonly spec: unknown;
    readonly values: Readonly<Record<string, WritableGrain<number>>>;
    readonly levels: Readonly<Record<string, WritableGrain<number>>>;
  }[];
  readonly cables: Grain<readonly Cable[]>;
  readonly context: BaseAudioContext;
  readonly repeat: (tick: () => void) => () => void;
};

/**
 * Builds the audio for a rack and keeps it following the rack's values and
 * cables. The engine only listens: changing the rack is nothing but setting its
 * grains. Returns the way to take it all down again.
 */
export const startEngine = ({ modules, cables, context, repeat }: Options) => {
  const instances = new Map(modules.map(({ id, spec }) => [id, instantiate(spec, context)]));

  const sync = followCables(instances);
  sync(cables());

  const subscriptions = [
    cables.subscribe(sync),
    ...modules.flatMap(({ id, values }) => {
      const { set } = instances.get(id)!;

      return Object.entries(values).map(([control, value]) => {
        set(control, value());

        return value.subscribe((next) => set(control, next));
      });
    }),
  ];

  const unfollow = followLeds({ modules, instances, repeat });

  return () => {
    unfollow();
    subscriptions.forEach((unsubscribe) => unsubscribe());
    instances.forEach((instance) => instance.dispose());
  };
};
