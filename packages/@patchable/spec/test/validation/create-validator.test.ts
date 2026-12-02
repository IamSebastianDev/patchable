import { expect, test } from 'vitest';
import { codes } from '../fixtures/codes.js';
import { manifests } from '../fixtures/manifests.js';
import { vcf } from '../fixtures/vcf.js';
import { createValidator } from '../../src/validation/create-validator.js';

const validate = createValidator(manifests);

test('accepts a complete module', () => {
  expect(validate(vcf)).toEqual({ ok: true, spec: vcf, issues: [] });
});

test.each([undefined, '', '   '])('requires a creator (%j)', (creator) => {
  const result = validate({ ...vcf, creator });
  expect(result.ok).toBe(false);
  expect(result.issues).toEqual(
    expect.arrayContaining([expect.objectContaining({ path: 'creator' })]),
  );
});

test.each([undefined, '', '   '])('requires a module ID (%j)', (id) => {
  const result = validate({ ...vcf, id });
  expect(result.ok).toBe(false);
  expect(result.issues).toEqual(expect.arrayContaining([expect.objectContaining({ path: 'id' })]));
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
