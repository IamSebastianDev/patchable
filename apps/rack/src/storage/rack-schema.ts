import { cableMaterials, colors, screwHeads } from '@patchable/spec';
import * as v from 'valibot';

const plug = v.object({ module: v.string(), jack: v.string() });
const place = v.object({ row: v.number(), x: v.number() });
// A material there no longer is becomes the usual one, rather than losing the rack.
const material = v.fallback(v.picklist(cableMaterials), cableMaterials[0]);
const look = { material, color: v.picklist(colors) };

/**
 * A rack as it is kept. Modules are named by where their spec comes from, not
 * carried, so that a change to one in the library shows in every rack.
 */
export const RackSchema = v.object({
  screws: v.picklist(screwHeads),
  modules: v.array(
    v.object({
      id: v.string(),
      source: v.string(),
      values: v.record(v.string(), v.number()),
      at: v.optional(place),
    }),
  ),
  cables: v.array(
    v.object({
      from: plug,
      to: plug,
      look: v.optional(v.partial(v.object(look))),
    }),
  ),
  size: v.optional(v.object({ hp: v.number(), rows: v.number() })),
  look: v.optional(v.object(look)),
});

export type KeptRack = v.InferOutput<typeof RackSchema>;
