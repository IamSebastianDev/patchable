import { expect, test } from 'vitest';
import { codes } from '../testing/codes.test.fixture.js';
import { manifests } from '../testing/manifests.test.fixture.js';
import { vcf } from '../testing/vcf.test.fixture.js';
import { createValidator } from './create-validator.js';

const validate = createValidator(manifests);

test('accepts a complete module', () => {
  expect(validate(vcf)).toEqual({ ok: true, spec: vcf, issues: [] });
});

test('reports shape errors with a path', () => {
  const result = validate({ ...vcf, controls: [{ id: 'k', kind: 'knob' }] });

  expect(result.ok).toBe(false);
  expect(result.issues[0]).toMatchObject({ code: 'shape', path: 'controls.0.min' });
});

test.each([null, 42, 'spec', []])('rejects %j without throwing', (input) => {
  expect(validate(input).ok).toBe(false);
});

test('rejects unknown fields, so typos do not pass silently', () => {
  expect(codes({ ...vcf, wiress: [] })).toEqual(['shape']);
});

test('rejects duplicate ids', () => {
  const nodes = [...vcf.nodes, { id: 'f', type: 'filter' }];

  expect(codes({ ...vcf, nodes })).toContain('duplicate-id');
});
