import { instantiate, patch } from '@patchable/runtime';
import type { ModuleSpec } from '@patchable/spec';

type Options = {
  readonly source: ModuleSpec;
  readonly output: ModuleSpec;
};

/** Binds the two modules to play, and returns `play`, which returns `stop`. */
export const createPlayer =
  ({ source, output }: Options) =>
  () => {
    // Browsers only let audio start from a user gesture, hence a context per play.
    const context = new AudioContext();

    // One cable into the left input: the output plays it on both sides.
    patch({
      from: { module: instantiate(source, context), jack: 'out' },
      to: { module: instantiate(output, context), jack: 'l' },
    });

    // Closing the context releases the modules and everything else in it.
    return () => void context.close();
  };
