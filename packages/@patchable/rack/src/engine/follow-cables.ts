import { patch, type ModuleInstance } from '@patchable/runtime';
import type { Cable } from '../patch/rack-patch.js';

/**
 * Keeps the patched audio equal to a list of cables. Returns the function that
 * takes the next list: only what differs is pulled or patched, so the cables
 * that stay are never interrupted.
 */
export const followCables = (instances: ReadonlyMap<string, ModuleInstance>) => {
  // What is patched right now, and how to pull each one out again.
  const patched = new Map<Cable, () => void>();

  const connect = ({ from, to }: Cable) =>
    patch({
      from: { module: instances.get(from.module)!, jack: from.jack },
      to: { module: instances.get(to.module)!, jack: to.jack },
    });

  return (cables: readonly Cable[]) => {
    const wanted = new Set(cables);

    // Pull first: an input takes one cable, so it has to be free for the next.
    [...patched]
      .filter(([cable]) => !wanted.has(cable))
      .forEach(([cable, unpatch]) => {
        unpatch();
        patched.delete(cable);
      });

    cables
      .filter((cable) => !patched.has(cable))
      .forEach((cable) => patched.set(cable, connect(cable)));
  };
};
