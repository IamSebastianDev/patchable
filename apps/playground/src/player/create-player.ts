import { instantiate } from '@patchable/runtime';
import type { ModuleSpec } from '@patchable/spec';

type Options = {
  readonly spec: ModuleSpec;
  readonly volume: number;
};

/** Binds what to play and how loud, and returns `play`, which returns `stop`. */
export const createPlayer =
  ({ spec, volume }: Options) =>
  () => {
    // Browsers only let audio start from a user gesture, hence a context per play.
    const context = new AudioContext();
    const master = new GainNode(context, { gain: volume });
    master.connect(context.destination);

    instantiate(spec, context).connect('out', master);

    // Closing the context releases the module and everything else in it.
    return () => void context.close();
  };
