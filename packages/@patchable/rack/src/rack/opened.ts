import { DEFAULT_CABLE_COLOR, needsPower, screwHeads, supplyIn } from '@patchable/spec';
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
  const ids = modules
    .filter((module) => module !== supply && needsPower(module.spec))
    .map(({ id }) => id);
  const autowire = patch.autowire ?? true;
  // What a patch says is left as it is; one that says nothing is wired for it.
  const wired = plugIn({ ids, wired: patch.wired ?? [], headers, auto: autowire && !patch.wired });

  return {
    modules: modules.map(createRackModule),
    cables: fittingCables(patch),
    screws: patch.screws ?? screwHeads[0],
    size,
    cableColor: patch.cableColor ?? DEFAULT_CABLE_COLOR,
    wired,
    autowire,
  };
};
