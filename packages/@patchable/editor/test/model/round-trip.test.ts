import { oscillator, output } from '@repository/fixtures';
import { expect, test } from 'vitest';
import { toSpec } from '../../src/model/to-spec.js';
import { everything } from '../fixtures/everything.js';
import { modelOf, validate } from '../fixtures/model-of.js';

test.each([oscillator, output, everything])('gives $name back as it was', (spec) => {
  expect(validate(spec).issues).toEqual([]);

  expect(toSpec(modelOf(spec).model)).toEqual(spec);
});

test('preserves a module identity while editing its name', () => {
  const { model } = modelOf({ ...oscillator, id: 'Maker:Oscillator' });
  model.name.set('Renamed');
  expect(toSpec(model).id).toBe('Maker:Oscillator');
});

test('leaves out what a spec leaves out', () => {
  const [, level] = toSpec(modelOf(everything).model).controls;

  expect(Object.keys(level!)).toEqual(['kind', 'id', 'min', 'max', 'default']);
});

test('shows a normal as the jack itself', () => {
  const { control } = modelOf(everything);
  const right = control('r');

  expect(right.kind === 'jack' && right.normal()).toBe(control('l'));
});

test('renames a control with one write, wires and normals following', () => {
  const { model, control } = modelOf(everything);

  control('l').id.set('left');
  control('tune').id.set('pitch');
  const spec = toSpec(model);

  expect(validate(spec).issues).toEqual([]);
  expect(spec.controls[5]).toMatchObject({ normal: 'left' });
  expect(spec.wires[0]).toEqual(['pitch', 'osc.frequency']);
});

test('renames a node with one write', () => {
  const { model, node } = modelOf(everything);

  node('amp').id.set('level_amp');

  expect(toSpec(model).wires[2]).toEqual(['osc.out', 'level_amp.in']);
});

test('offers a grain for every setting of a node, and a port for every port', () => {
  const { node } = modelOf(everything);

  expect(Object.keys(node('osc').params)).toEqual(['frequency', 'detune', 'type']);
  expect(Object.keys(node('amp').ports)).toEqual(['in', 'gain', 'out']);
  expect(node('amp').ports['out']).toMatchObject({ role: 'source', type: 'sig' });
});

test('keeps the quick reference through validation and editing', () => {
  const spec = { ...oscillator, manual: '# Patch ideas\n\nTry **FM**.' };
  expect(validate(spec).issues).toEqual([]);
  expect(toSpec(modelOf(spec).model)).toEqual(spec);
});
