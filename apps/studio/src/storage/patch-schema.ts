import * as v from 'valibot';
import { RackSchema } from './rack-schema.js';

/** A rack saved by name. */
export const PatchSchema = v.object({
  id: v.string(),
  version: v.literal(1),
  name: v.string(),
  updatedAt: v.number(),
  rack: RackSchema,
});

export type StoredPatch = v.InferOutput<typeof PatchSchema>;
