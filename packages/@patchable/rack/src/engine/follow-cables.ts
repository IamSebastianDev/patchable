import { patch, type ModuleInstance } from '@patchable/runtime';
import type { Cable } from '@patchable/spec';

/** What a cable joins. How it looks is nothing to the sound. */
const joins = ({ from, to }: Cable) => `${from.module}.${from.jack}>${to.module}.${to.jack}`;

/**
 * Keeps the patched audio equal to a list of cables. Returns the function that
 * takes the next list: only what joins differently is pulled or patched, so the
 * cables that stay are never interrupted.
 */
export const followCables = (instances: ReadonlyMap<string, ModuleInstance>) => {
  // What is patched right now, and how to pull each one out again.
  const patched = new Map<string, () => void>();

  const connect = ({ from, to }: Cable) =>
    patch({
      from: { module: instances.get(from.module)!, jack: from.jack },
      to: { module: instances.get(to.module)!, jack: to.jack },
    });

  return (cables: readonly Cable[]) => {
    const wanted = new Set(cables.map(joins));

    // Pull first: an input takes one cable, so it has to be free for the next.
    [...patched]
      .filter(([joined]) => !wanted.has(joined))
      .forEach(([joined, unpatch]) => {
        unpatch();
        patched.delete(joined);
      });

    cables
      .filter((cable) => !patched.has(joins(cable)))
      .forEach((cable) => patched.set(joins(cable), connect(cable)));
  };
};
