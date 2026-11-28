import { DEFAULT_CASE, type CaseSize } from '@patchable/spec';
import type { PatchModule } from '../patch/rack-patch.js';
import { fits, freePlace, grownFor, sized, smallestCase, type Occupant } from './placement.js';

type Options = {
  readonly modules: readonly PatchModule[];
  readonly size?: CaseSize | undefined;
};

type Placing = {
  readonly placed: readonly (PatchModule & Occupant)[];
  /** The case so far, which a module without room adds a row to. */
  readonly size: CaseSize;
};

/**
 * Gives every module a place: its own where that still fits, otherwise the next
 * room there is, and a case large enough for them all.
 */
export const placeModules = ({ modules, size = DEFAULT_CASE }: Options) => {
  const { placed, size: grown } = modules.reduce<Placing>(
    ({ placed: others, size: current }, module) => {
      // A module too wide for the case widens it.
      const room = { ...current, hp: Math.max(current.hp, module.spec.hp ?? 0) };
      const { at } = module;
      const kept = at && fits({ occupant: { ...module, at }, others, size: room });
      const place = kept ? at : freePlace({ spec: module.spec, others, size: room });

      return {
        placed: others.concat({ ...module, at: place }),
        size: grownFor(room, place, module.spec),
      };
    },
    { placed: [], size },
  );
  const needed = smallestCase(placed);

  return {
    modules: placed,
    size: sized({
      ...grown,
      hp: Math.max(grown.hp, needed.hp),
      rows: Math.max(grown.rows, needed.rows),
    }),
  };
};
