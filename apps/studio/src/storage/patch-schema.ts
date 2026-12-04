import * as v from 'valibot';
import { RackSchema } from './rack-schema.js';

/** A rack saved by name. */
export const PatchSchema = v.object({
  id: v.string(),
  version: v.literal(1),
  name: v.string(),
  creator: v.optional(v.string()),
  description: v.optional(v.string()),
  tags: v.optional(v.array(v.string())),
  // The published patch this is a local copy of, kept for repeated Open actions.
  source: v.optional(v.string()),
  modules: v.optional(v.record(v.string(), v.string())),
  updatedAt: v.number(),
  rack: RackSchema,
});

export type StoredPatch = v.InferOutput<typeof PatchSchema>;
