import { expect, test } from 'vitest';
import { codes } from '../fixtures/codes.js';
import { manifests } from '../fixtures/manifests.js';
import { vcf } from '../fixtures/vcf.js';
import { createValidator } from '../../src/validation/create-validator.js';
import type { Wire } from '../../src/wire/wire-schema.js';

const withWires = (...wires: Wire[]) => ({ ...vcf, wires });

test.each<[Wire, string]>([
  [['missing', 'f.in'], 'unknown-endpoint'],
  [['in', 'f.constructor'], 'unknown-endpoint'],
  [['out', 'f.in'], 'wrong-direction'],
  [['in', 'f.out'], 'wrong-direction'],
  [['cutoff', 'f.in'], 'incompatible-types'],
  [['in', 'f.type'], 'incompatible-types'],
])('rejects the wire %j as %s', (wire, code) => {
  expect(codes(withWires(wire))).toEqual([code]);
});

test('rejects a switch whose options the target does not know', () => {
  const controls = [{ id: 'mode', kind: 'switch', options: ['lowpass', 'LP'] }];
  const spec = { ...vcf, controls, wires: [['mode', 'f.type']] };

  expect(codes(spec)).toEqual(['incompatible-options']);
});

test('rejects a repeated wire', () => {
  expect(codes(withWires(['in', 'f.in'], ['in', 'f.in']))).toEqual(['duplicate-wire']);
});

test('sums signals silently', () => {
  expect(codes(withWires(['in', 'f.in'], ['cv', 'f.in']))).toEqual([]);
});

test('warns when two controls set one target', () => {
  const spec = withWires(['cutoff', 'f.frequency'], ['res', 'f.frequency']);

  expect(createValidator(manifests)(spec)).toMatchObject({
    ok: true,
    issues: [{ severity: 'warning', code: 'ambiguous-fan-in' }],
  });
});

test('lets buttons and gate jacks patch like any signal', () => {
  const spec = {
    id: 'Test:x',
    name: 'x',
    creator: 'Test',
    controls: [
      { id: 'push', kind: 'button' },
      { id: 'trig', kind: 'jack', dir: 'in', gate: true },
      { id: 'lamp', kind: 'led' },
    ],
    nodes: [{ id: 'g', type: 'gain' }],
    wires: [
      ['push', 'g.in'],
      ['trig', 'g.gain'],
      ['g.out', 'lamp'],
    ],
  };

  expect(codes(spec)).toEqual([]);
});
