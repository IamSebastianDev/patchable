import { colors, screwHeads } from '@patchable/spec';
import * as v from 'valibot';

const plug = v.object({ module: v.string(), jack: v.string() });
const place = v.object({ row: v.number(), x: v.number() });
const color = v.optional(v.picklist(colors));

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
      color,
    }),
  ),
  size: v.optional(v.object({ hp: v.number(), rows: v.number() })),
  cableColor: color,
  supply: v.optional(v.object({ size: v.picklist(['small', 'medium', 'large']), at: place })),
  wired: v.optional(v.array(v.string())),
});

export type KeptRack = v.InferOutput<typeof RackSchema>;
