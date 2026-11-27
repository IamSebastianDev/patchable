import { expect, test } from 'vitest';
import { moduleSpecJsonSchema } from './module-json-schema.js';

test('describes the module shape and refuses unknown fields', () => {
  expect(moduleSpecJsonSchema()).toMatchObject({
    type: 'object',
    required: ['name', 'controls', 'nodes', 'wires'],
    additionalProperties: false,
  });
});
