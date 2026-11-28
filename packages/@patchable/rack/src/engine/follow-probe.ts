import type { Grain, WritableGrain } from '@grainular/grains';
import type { ModuleInstance } from '@patchable/runtime';
import type { Plug, ProbeReading } from '@patchable/spec';
import { createLook } from '../probe/create-look.js';

export type Probe = {
  readonly probed: Grain<Plug | undefined>;
  readonly reading: WritableGrain<ProbeReading | undefined>;
};

type Options = Probe & {
  readonly instances: ReadonlyMap<string, ModuleInstance>;
  readonly context: BaseAudioContext;
  readonly repeat: (tick: () => void) => () => void;
};

/**
 * Listens in on whichever jack is probed, and costs nothing while none is.
 * Returns the way to stop.
 */
export const followProbe = ({ probed, reading, instances, context, repeat }: Options) => {
  const listen = ({ module, jack }: Plug) => {
    let heard: ModuleInstance | undefined;
    let tap: ReturnType<ModuleInstance['tap']>;
    let look = createLook(context);

    const stop = repeat(() => {
      // A module can be built anew, or lose its power, while it is listened to.
      const instance = instances.get(module);
      if (instance !== heard) {
        tap?.dispose();
        tap = instance?.tap(jack);
        look = createLook(context);
        heard = instance;
      }

      reading.set(tap && look(tap.read()));
    });

    return () => {
      stop();
      tap?.dispose();
      reading.set(undefined);
    };
  };

  let stop: (() => void) | undefined;
  const follow = (plug: Plug | undefined) => {
    stop?.();
    stop = plug && listen(plug);
  };
  follow(probed());
  const unsubscribe = probed.subscribe(follow);

  return () => {
    unsubscribe();
    stop?.();
  };
};
