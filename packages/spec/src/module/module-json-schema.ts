import { toJsonSchema } from '@valibot/to-json-schema';
import { ModuleSpecSchema } from './module-schema.js';

/**
 * JSON Schema for the shape of a module spec. It cannot express the meaning
 * checks, so a spec that passes it still needs the validator.
 *
 * `finite` has no JSON Schema equivalent, and JSON numbers are always finite.
 */
export const moduleSpecJsonSchema = () =>
  toJsonSchema(ModuleSpecSchema, { ignoreActions: ['finite'] });
