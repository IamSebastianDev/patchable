import { DEFAULT_CABLE_COLOR, screwHeads, supplyIn } from '@patchable/spec';
import type { RackPatch } from '../patch/rack-patch.js';
import { plugIn } from '../power/plug-in.js';
import { createRackModule } from './create-rack-module.js';
import { fittingCables } from './fitting-cables.js';
import { placeModules } from './place-modules.js';

/** Everything a patch says, with places given to whatever has none. */
export const opened = (patch: RackPatch) => {
  const { modules, size } = placeModules(patch);
  const supply = modules.find(({ spec }) => supplyIn(spec));
  const headers = supply ? supplyIn(supply.spec)!.headers : 0;
  const ids = modules.filter((module) => module !== supply).map(({ id }) => id);
  // A patch that says nothing is wired as far as its supply goes.
  const wired = patch.wired ?? plugIn({ ids, wired: [], headers });

  return {
    modules: modules.map(createRackModule),
    cables: fittingCables(patch),
    screws: patch.screws ?? screwHeads[0],
    size,
    cableColor: patch.cableColor ?? DEFAULT_CABLE_COLOR,
    wired,
  };
};
