import * as v from 'valibot';

/** A sound as the database holds it. */
export const SampleSchema = v.object({
  id: v.string(),
  name: v.string(),
  rate: v.pipe(v.number(), v.minValue(1)),
  data: v.instance(Float32Array),
});
