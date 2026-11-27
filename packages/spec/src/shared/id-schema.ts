import * as v from 'valibot';

/**
 * Id of a control or node. Dots are excluded on purpose: they separate a node
 * from its port in an endpoint.
 */
export const IdSchema = v.pipe(v.string(), v.regex(/^[a-z][a-z0-9_]*$/));
