import * as v from 'valibot';
import { RackSchema } from './rack-schema.js';

/**
 * The rack as it is being worked on, saved as it changes, and which patch it was
 * opened from or last saved as.
 */
export const WorkingSchema = v.object({
  id: v.literal('rack'),
  version: v.literal(1),
  rack: RackSchema,
  patch: v.optional(v.string()),
  /** The built-in it was opened from, until it is saved as one of your own. */
  from: v.optional(v.string()),
  /** The rack as last saved or opened, written out. */
  saved: v.string(),
  /** When each library module it holds had last changed, by module id. */
  seen: v.record(v.string(), v.number()),
});

export type Working = v.InferOutput<typeof WorkingSchema>;
