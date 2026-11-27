import * as v from 'valibot';

/** `NaN` and `Infinity` cannot be written to JSON, so a spec never holds them. */
export const NumberSchema = v.pipe(v.number(), v.finite());
