import * as v from 'valibot';
import { GroupNameSchema } from '../shared/group-name-schema.js';
import { IdSchema } from '../shared/id-schema.js';
import { NumberSchema } from '../shared/number-schema.js';

export const NodeSchema = v.strictObject({
  id: IdSchema,
  // Which types exist is up to the manifests, so any name passes the shape check.
  type: v.pipe(v.string(), v.minLength(1)),
  // Starting values for `param`, `value` and `enum` inputs.
  params: v.optional(v.record(v.string(), v.union([NumberSchema, v.string()]))),
  // For a node that runs code: what it runs, in place of its manifest's.
  code: v.optional(v.string()),
  x: v.optional(NumberSchema),
  y: v.optional(NumberSchema),
  // Held where it is while being designed: it cannot be moved or deleted by hand.
  locked: v.optional(v.boolean()),
  group: v.optional(GroupNameSchema),
});

export type ModuleNode = v.InferOutput<typeof NodeSchema>;
