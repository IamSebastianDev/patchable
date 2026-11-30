import type { SampleStore } from '@patchable/nodes/factories';
import { caseStyles, DEFAULT_CABLE_COLOR, needsPower, screwHeads, supplyIn } from '@patchable/spec';
import type { RackPatch } from '../patch/rack-patch.js';
import { moduleDraw } from '../power/module-draw.js';
import { plugIn } from '../power/plug-in.js';
import { toWiring } from '../power/to-wiring.js';
import { createRackModule } from './create-rack-module.js';
import { fittingCables } from './fitting-cables.js';
import { placeModules } from './place-modules.js';

/** Everything a patch says, with places given to whatever has none. */
export const opened = (patch: RackPatch, samples?: SampleStore) => {
  const { modules, size } = placeModules(patch);
  const units = modules.flatMap(({ id, spec }) => {
    const supply = supplyIn(spec);
    return supply ? [{ id, headers: supply.headers, capacity: supply.capacity }] : [];
  });
  const fed = modules.filter(({ spec }) => !supplyIn(spec) && needsPower(spec));
  const autowire = patch.autowire ?? true;
  // What a patch says is left as it is; one that says nothing is wired for it.
  const wired = plugIn({
    units,
    ids: fed.map(({ id }) => id),
    draw: (id) => moduleDraw(fed.find((module) => module.id === id)!.spec),
    wired: toWiring(patch.wired, units[0]?.id),
    auto: autowire && !patch.wired,
  });

  return {
    modules: modules.map((module) => createRackModule(module, samples)),
    cables: fittingCables(patch),
    screws: patch.screws ?? screwHeads[0],
    caseStyle: patch.caseStyle ?? caseStyles[0],
    size,
    cableColor: patch.cableColor ?? DEFAULT_CABLE_COLOR,
    cableOpacity: patch.cableOpacity ?? 1,
    wired,
    autowire,
  };
};
