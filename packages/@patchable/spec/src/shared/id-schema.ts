import * as v from 'valibot';

/**
 * Id of a control or node. Dots are excluded on purpose: they separate a node
 * from its port in an endpoint.
 */
export const ID_PATTERN = /^[a-z][a-z0-9_]*$/;

export const IdSchema = v.pipe(v.string(), v.regex(ID_PATTERN));
