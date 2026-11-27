import { DEFAULT_CABLE_COLOR, screwHeads, supplies, type Supply } from '@patchable/spec';
import type { RackPatch } from '../patch/rack-patch.js';
import { plugIn } from '../power/plug-in.js';
import { createRackModule } from './create-rack-module.js';
import { fittingCables } from './fitting-cables.js';
import { placeModules } from './place-modules.js';
import { SUPPLY_ID } from './supply-id.js';

const occupying = ({ size, at }: Supply) => ({ id: SUPPLY_ID, spec: supplies[size], at });

/** Everything a patch says, with places given to whatever has none. */
export const opened = (patch: RackPatch) => {
  const { supply, wired = [] } = patch;
  const taken = supply ? [occupying(supply)] : [];
  const { modules, size } = placeModules({ ...patch, taken });
  const ids = modules.map(({ id }) => id);

  return {
    modules: modules.map(createRackModule),
    cables: fittingCables(patch),
    screws: patch.screws ?? screwHeads[0],
    size,
    cableColor: patch.cableColor ?? DEFAULT_CABLE_COLOR,
    supply,
    // A patch that says nothing is wired as far as its supply goes.
    wired: supply ? (patch.wired ? [...wired] : plugIn({ ids, wired, size: supply.size })) : [],
  };
};
