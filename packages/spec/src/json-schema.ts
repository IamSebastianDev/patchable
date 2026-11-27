import { toJsonSchema } from '@valibot/to-json-schema';
import { ModuleSpecSchema } from './schema.js';

/**
 * JSON Schema for the shape of a module spec. It cannot express the meaning
 * checks, so a spec that passes it still needs `validate`.
 */
export function moduleSpecJsonSchema(): ReturnType<typeof toJsonSchema> {
  // `finite` has no JSON Schema equivalent, and JSON numbers are always finite.
  return toJsonSchema(ModuleSpecSchema, { ignoreActions: ['finite'] });
}
