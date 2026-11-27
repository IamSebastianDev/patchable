import type { RackPatch } from '@patchable/rack';
import type { KeptRack } from '../storage/rack-schema.js';
import { specOf } from './spec-of.js';

/** A kept rack with its specs looked up. A module that is gone is left out. */
export const fromKept = ({ screws, modules, cables }: KeptRack): RackPatch => ({
  screws,
  cables,
  modules: modules.flatMap((module) => {
    const spec = specOf(module.source);
    return spec ? [{ ...module, spec }] : [];
  }),
});
