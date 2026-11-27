import type { RackPatch } from '@patchable/rack';
import { screwHeads } from '@patchable/spec';
import type { KeptRack } from '../storage/rack-schema.js';

/** A rack as it is kept: modules by source, without their specs. */
export const toKept = ({ modules, cables, screws = screwHeads[0] }: RackPatch): KeptRack => ({
  screws,
  modules: modules.map(({ id, source = '', values = {} }) => ({
    id,
    source,
    values: { ...values },
  })),
  cables: cables.map(({ from, to }) => ({ from: { ...from }, to: { ...to } })),
});
