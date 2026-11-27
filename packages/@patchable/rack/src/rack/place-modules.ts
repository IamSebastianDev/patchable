import { DEFAULT_CASE, type CaseSize } from '@patchable/spec';
import type { PatchModule } from '../patch/rack-patch.js';
import { fits, freePlace, smallestCase, type Occupant } from './placement.js';

type Options = {
  readonly modules: readonly PatchModule[];
  readonly size?: CaseSize | undefined;
};

/**
 * Gives every module a place: its own where that still fits, otherwise the next
 * room there is, and a case large enough for them all.
 */
export const placeModules = ({ modules, size = DEFAULT_CASE }: Options) => {
  const placed = modules.reduce<(PatchModule & Occupant)[]>((others, module) => {
    // A module too wide for the case widens it.
    const room = { ...size, hp: Math.max(size.hp, module.spec.hp ?? 0) };
    const { at } = module;
    const kept = at && fits({ occupant: { ...module, at }, others, size: room });
    const place = kept ? at : freePlace({ spec: module.spec, others, size: room });

    return others.concat({ ...module, at: place });
  }, []);
  const needed = smallestCase(placed);

  return {
    modules: placed,
    size: { hp: Math.max(size.hp, needed.hp), rows: Math.max(size.rows, needed.rows) },
  };
};
