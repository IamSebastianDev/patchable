import * as v from 'valibot';
import { KeptRackSchema } from './kept-rack.js';

const sound = v.object({ name: v.string(), rate: v.number(), data: v.string() });

/** The format used by Studio exports and contributed patch files. */
export const PatchFileSchema = v.object({
  patchable: v.literal('patch'),
  version: v.picklist([2, 3]),
  name: v.string(),
  rack: KeptRackSchema,
  modules: v.record(v.string(), v.string()),
  sounds: v.optional(v.record(v.string(), sound)),
});
