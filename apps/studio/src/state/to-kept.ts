import type { PatchModule, RackPatch } from '@patchable/rack';
import { screwHeads, type Cable } from '@patchable/spec';
import type { KeptRack } from '../storage/rack-schema.js';

const keptModule = ({ id, source = '', values = {}, choices, mappings, at }: PatchModule) => ({
  id,
  source,
  values: { ...values },
  ...(choices && { choices: { ...choices } }),
  ...(mappings && { mappings: { ...mappings } }),
  ...(at && { at: { ...at } }),
});

const keptCable = ({ from, to, color, opacity }: Cable) => ({
  from: { ...from },
  to: { ...to },
  ...(color && { color }),
  ...(opacity !== undefined && { opacity }),
});

/** A copy that can be written to, in either of the shapes wiring has had. */
const keptWiring = (wired: NonNullable<RackPatch['wired']>): NonNullable<KeptRack['wired']> =>
  isList(wired)
    ? [...wired]
    : Object.fromEntries(Object.entries(wired).map(([supply, headers]) => [supply, [...headers]]));

const isList = (wired: NonNullable<RackPatch['wired']>): wired is readonly string[] =>
  Array.isArray(wired);

const keptSize = ({ hp, rows, utility }: NonNullable<RackPatch['size']>) => ({
  hp,
  rows,
  ...(utility && { utility: [...utility] }),
});

/** A rack as it is kept: modules by source, without their specs. */
export const toKept = (patch: RackPatch): KeptRack => {
  const { modules, cables, size, cableColor, wired, autowire } = patch;
  const { screws = screwHeads[0], caseStyle, cableOpacity = 1 } = patch;

  return {
    screws,
    ...(caseStyle && { caseStyle }),
    ...(size && { size: keptSize(size) }),
    ...(cableColor && { cableColor }),
    // Only where it says something, so that racks kept before it are not changed.
    ...(cableOpacity < 1 && { cableOpacity }),
    ...(wired && { wired: keptWiring(wired) }),
    ...(autowire !== undefined && { autowire }),
    modules: modules.map(keptModule),
    cables: cables.map(keptCable),
  };
};
