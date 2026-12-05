import * as v from 'valibot';

/**
 * The group a part or node is in while being designed. The name is the group:
 * whatever on one side carries it belongs together. The rack does not mind it.
 */
export const GroupNameSchema = v.pipe(v.string(), v.regex(/\S/, 'Enter a group name.'));
