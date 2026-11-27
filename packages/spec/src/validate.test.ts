import { describe, expect, test } from 'vitest';
import { moduleSpecJsonSchema } from './json-schema.js';
import type { ManifestRegistry } from './manifest.js';
import { canConnect } from './ports.js';
import type { ModuleSpec } from './schema.js';
import { validate } from './validate.js';

const manifests: ManifestRegistry = {
  filter: {
    type: 'filter',
    inputs: {
      in: { type: 'sig' },
      frequency: { type: 'param', default: 350 },
      Q: { type: 'param', default: 1 },
      detune: { type: 'param', default: 0 },
      type: { type: 'enum', options: ['lowpass', 'bandpass', 'highpass'] },
    },
    outputs: { out: { type: 'sig' } },
  },
  gain: {
    type: 'gain',
    inputs: { in: { type: 'sig' }, gain: { type: 'param', default: 1, min: -10, max: 10 } },
    outputs: { out: { type: 'sig' } },
  },
};

const vcf: ModuleSpec = {
  name: 'VCF',
  hp: 12,
  controls: [
    { id: 'cutoff', kind: 'knob', min: 30, max: 16000, curve: 'exp', default: 480 },
    { id: 'res', kind: 'knob', min: 0.3, max: 22, default: 4 },
    { id: 'cvamt', kind: 'knob', min: -4800, max: 4800, default: 0 },
    { id: 'mode', kind: 'switch', options: ['lowpass', 'highpass'], labels: ['LP', 'HP'] },
    { id: 'in', kind: 'jack', dir: 'in' },
    { id: 'cv', kind: 'jack', dir: 'in' },
    { id: 'out', kind: 'jack', dir: 'out' },
  ],
  nodes: [
    { id: 'f', type: 'filter' },
    { id: 'ca', type: 'gain', params: { gain: 0 } },
  ],
  wires: [
    ['in', 'f.in'],
    ['cutoff', 'f.frequency'],
    ['res', 'f.Q'],
    ['mode', 'f.type'],
    ['cv', 'ca.in'],
    ['cvamt', 'ca.gain'],
    ['ca.out', 'f.detune'],
    ['f.out', 'out'],
  ],
};

function codes(input: unknown): string[] {
  return validate(input, manifests).issues.map((issue) => issue.code);
}

function withWires(...wires: ModuleSpec['wires']): ModuleSpec {
  return { ...vcf, wires };
}

describe('validate', () => {
  test('accepts a complete module', () => {
    expect(validate(vcf, manifests)).toEqual({ ok: true, spec: vcf, issues: [] });
  });

  test('reports shape errors with a path', () => {
    const result = validate({ ...vcf, controls: [{ id: 'k', kind: 'knob' }] }, manifests);
    expect(result.ok).toBe(false);
    expect(result.issues[0]).toMatchObject({ code: 'shape', path: 'controls.0.min' });
  });

  test.each([null, 42, 'spec', []])('rejects %j without throwing', (input) => {
    expect(validate(input, manifests).ok).toBe(false);
  });

  test('rejects unknown fields, so typos do not pass silently', () => {
    expect(codes({ ...vcf, wiress: [] })).toEqual(['shape']);
  });

  test('rejects duplicate ids', () => {
    const nodes = [...vcf.nodes, { id: 'f', type: 'filter' }];
    expect(codes({ ...vcf, nodes })).toContain('duplicate-id');
  });

  test.each([
    { id: 'k', kind: 'knob', min: 1, max: 1, default: 1 },
    { id: 'k', kind: 'knob', min: 0, max: 1, default: 2 },
    { id: 'k', kind: 'knob', min: 0, max: 1, curve: 'exp', default: 0.5 },
    { id: 's', kind: 'switch', options: ['a', 'a'] },
    { id: 's', kind: 'switch', options: ['a', 'b'], labels: ['A'] },
    { id: 's', kind: 'switch', options: ['a', 'b'], default: 'c' },
  ])('rejects the inconsistent control %j', (control) => {
    expect(codes({ name: 'x', controls: [control], nodes: [], wires: [] })).toEqual([
      'invalid-control',
    ]);
  });

  test('rejects unknown node types, including inherited property names', () => {
    for (const type of ['nope', 'constructor', '__proto__']) {
      const spec = { name: 'x', controls: [], nodes: [{ id: 'n', type }], wires: [] };
      expect(codes(spec)).toEqual(['unknown-node-type']);
    }
  });

  test.each([
    [{ nope: 1 }],
    [{ in: 1 }],
    [{ frequency: 'high' }],
    [{ type: 'notch' }],
    [{ toString: 1 }],
  ])('rejects the params %j', (params) => {
    const spec = {
      name: 'x',
      controls: [],
      nodes: [{ id: 'f', type: 'filter', params }],
      wires: [],
    };
    expect(codes(spec)).toHaveLength(1);
    expect(validate(spec, manifests).issues.every((i) => i.code === 'invalid-param')).toBe(true);
  });

  test('enforces a manifest range on params', () => {
    const nodes = [{ id: 'g', type: 'gain', params: { gain: 11 } }];
    expect(codes({ name: 'x', controls: [], nodes, wires: [] })).toEqual(['invalid-param']);
  });

  test.each([
    [['missing', 'f.in'], 'unknown-endpoint'],
    [['in', 'f.constructor'], 'unknown-endpoint'],
    [['out', 'f.in'], 'wrong-direction'],
    [['in', 'f.out'], 'wrong-direction'],
    [['cutoff', 'f.in'], 'incompatible-types'],
    [['in', 'f.type'], 'incompatible-types'],
  ] as const)('rejects the wire %j as %s', (wire, code) => {
    expect(codes(withWires([...wire]))).toEqual([code]);
  });

  test('rejects a switch whose options the target does not know', () => {
    const controls = [{ id: 'mode', kind: 'switch', options: ['lowpass', 'LP'] }];
    expect(codes({ ...vcf, controls, wires: [['mode', 'f.type']] })).toEqual([
      'incompatible-options',
    ]);
  });

  test('rejects a repeated wire', () => {
    expect(codes(withWires(['in', 'f.in'], ['in', 'f.in']))).toEqual(['duplicate-wire']);
  });

  test('sums signals silently but warns when two controls set one target', () => {
    expect(codes(withWires(['in', 'f.in'], ['cv', 'f.in']))).toEqual([]);

    const result = validate(
      withWires(['cutoff', 'f.frequency'], ['res', 'f.frequency']),
      manifests,
    );
    expect(result.ok).toBe(true);
    expect(result.issues).toMatchObject([{ severity: 'warning', code: 'ambiguous-fan-in' }]);
  });

  test('lets buttons and gate jacks patch like any signal', () => {
    const spec: ModuleSpec = {
      name: 'x',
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
});

describe('canConnect', () => {
  test('never accepts param as a source', () => {
    for (const to of ['sig', 'param', 'value', 'enum'] as const) {
      expect(canConnect('param', to)).toBe(false);
    }
  });
});

describe('moduleSpecJsonSchema', () => {
  test('describes the module shape and refuses unknown fields', () => {
    expect(moduleSpecJsonSchema()).toMatchObject({
      type: 'object',
      required: ['name', 'controls', 'nodes', 'wires'],
      additionalProperties: false,
    });
  });
});
