import * as v from 'valibot';
import { NumberSchema } from '../shared/number-schema.js';

/** A personal collection of panel settings, associated with a module definition. */
export const ModulePresetSchema = v.object({
  id: v.string(),
  moduleId: v.string(),
  name: v.pipe(v.string(), v.trim(), v.minLength(1)),
  values: v.record(v.string(), NumberSchema),
});

export type ModulePreset = v.InferOutput<typeof ModulePresetSchema>;
