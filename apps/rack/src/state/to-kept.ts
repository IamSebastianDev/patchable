import type { PatchModule, RackPatch } from '@patchable/rack';
import { screwHeads, type Cable } from '@patchable/spec';
import type { KeptRack } from '../storage/rack-schema.js';

const keptModule = ({ id, source = '', values = {}, at }: PatchModule) => ({
  id,
  source,
  values: { ...values },
  ...(at && { at: { ...at } }),
});

const keptCable = ({ from, to, color }: Cable) => ({
  from: { ...from },
  to: { ...to },
  ...(color && { color }),
});

/** A rack as it is kept: modules by source, without their specs. */
export const toKept = (patch: RackPatch): KeptRack => {
  const { modules, cables, screws = screwHeads[0], size, cableColor, supply, wired } = patch;

  return {
    screws,
    ...(size && { size: { ...size } }),
    ...(cableColor && { cableColor }),
    ...(supply && { supply: { size: supply.size, at: { ...supply.at } } }),
    ...(wired && { wired: [...wired] }),
    modules: modules.map(keptModule),
    cables: cables.map(keptCable),
  };
};
