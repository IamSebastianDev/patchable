import { DEFAULT_CABLE_COLOR, screwHeads } from '@patchable/spec';
import type { RackPatch } from '../patch/rack-patch.js';
import { plugIn } from '../power/plug-in.js';
import { createRackModule } from './create-rack-module.js';
import { fittingCables } from './fitting-cables.js';
import { placeModules } from './place-modules.js';

/** Everything a patch says, with places given to whatever has none. */
export const opened = (patch: RackPatch) => {
  const { modules, size } = placeModules(patch);
  const supply = modules.find(({ spec }) => spec.supply)?.spec.supply;
  const ids = modules.filter(({ spec }) => !spec.supply).map(({ id }) => id);
  // A patch that says nothing is wired as far as its supply goes.
  const wired = patch.wired ?? plugIn({ ids, wired: [], headers: supply?.headers ?? 0 });

  return {
    modules: modules.map(createRackModule),
    cables: fittingCables(patch),
    screws: patch.screws ?? screwHeads[0],
    size,
    cableColor: patch.cableColor ?? DEFAULT_CABLE_COLOR,
    wired,
  };
};
