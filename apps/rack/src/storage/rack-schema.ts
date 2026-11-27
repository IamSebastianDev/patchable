import { screwHeads } from '@patchable/spec';
import * as v from 'valibot';

const plug = v.object({ module: v.string(), jack: v.string() });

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
    }),
  ),
  cables: v.array(v.object({ from: plug, to: plug })),
});

export type KeptRack = v.InferOutput<typeof RackSchema>;
