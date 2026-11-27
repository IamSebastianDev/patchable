import type { PatchModule, RackPatch } from '@patchable/rack';
import { screwHeads, type Cable } from '@patchable/spec';
import type { KeptRack } from '../storage/rack-schema.js';

const keptModule = ({ id, source = '', values = {}, at }: PatchModule) => ({
  id,
  source,
  values: { ...values },
  ...(at && { at: { ...at } }),
});

const keptCable = ({ from, to, look }: Cable) => ({
  from: { ...from },
  to: { ...to },
  ...(look && { look: { ...look } }),
});

/** A rack as it is kept: modules by source, without their specs. */
export const toKept = (patch: RackPatch): KeptRack => {
  const { modules, cables, screws = screwHeads[0], size, look } = patch;

  return {
    screws,
    ...(size && { size: { ...size } }),
    ...(look && { look: { ...look } }),
    modules: modules.map(keptModule),
    cables: cables.map(keptCable),
  };
};
