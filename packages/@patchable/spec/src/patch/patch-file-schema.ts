import * as v from 'valibot';
import { KeptRackSchema } from './kept-rack.js';

const sound = v.object({ name: v.string(), rate: v.number(), data: v.string() });

/** The format used by Studio exports and contributed patch files. */
export const PatchFileSchema = v.object({
  patchable: v.literal('patch'),
  version: v.picklist([2, 3]),
  name: v.string(),
  creator: v.optional(v.string()),
  description: v.optional(v.string()),
  tags: v.optional(v.array(v.string())),
  rack: KeptRackSchema,
  modules: v.record(v.string(), v.string()),
  sounds: v.optional(v.record(v.string(), sound)),
});
