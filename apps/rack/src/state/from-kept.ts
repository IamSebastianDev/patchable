import type { RackPatch } from '@patchable/rack';
import type { KeptRack } from '../storage/rack-schema.js';
import { currentSource } from './current-source.js';
import { specOf } from './spec-of.js';

/** A kept rack with its specs looked up. A module that is gone is left out. */
export const fromKept = ({ modules, ...rest }: KeptRack): RackPatch => ({
  ...rest,
  modules: modules.flatMap((module) => {
    const source = currentSource(module.source);
    const spec = specOf(source);
    return spec ? [{ ...module, source, spec }] : [];
  }),
});
