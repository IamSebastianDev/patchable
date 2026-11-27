import * as v from 'valibot';

/** `controlId` or `nodeId.portName`. Port names follow Web Audio, e.g. `Q` or `delayTime`. */
const EndpointNameSchema = v.pipe(
  v.string(),
  v.regex(/^[a-z][a-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)?$/),
);

export const WireSchema = v.strictTuple([EndpointNameSchema, EndpointNameSchema]);

export type Wire = v.InferOutput<typeof WireSchema>;
