import { expect, test } from 'vitest';
import { moduleSpecJsonSchema } from '../../src/module/module-json-schema.js';

test('describes the module shape and refuses unknown fields', () => {
  expect(moduleSpecJsonSchema()).toMatchObject({
    type: 'object',
    required: ['id', 'name', 'creator', 'controls', 'nodes', 'wires'],
    additionalProperties: false,
  });
});
