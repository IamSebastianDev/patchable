import * as v from 'valibot';

/** What is remembered about how the app was left. */
export const PreferencesSchema = v.object({
  id: v.literal('preferences'),
  version: v.literal(1),
  /** The library module open in the workshop. */
  editing: v.optional(v.string()),
});
