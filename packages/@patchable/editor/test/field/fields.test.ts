import { expect, test } from 'vitest';
import { controlFields } from '../../src/field/control-fields.js';
import { moduleFields } from '../../src/field/module-fields.js';
import { spec } from '../fixtures/spec.js';

const fieldsFor = (index: number) =>
  controlFields({ control: spec.controls[index]!, spec, at: { x: 1, y: 2 } });
const field = (index: number, name: string) =>
  fieldsFor(index).find((candidate) => candidate.name === name)!;
const names = (index: number) => fieldsFor(index).map(({ name }) => name);

test('offers each kind of control its own fields', () => {
  expect(names(0)).toEqual(['id', 'label', 'min', 'max', 'default', 'curve', 'x', 'y']);
  expect(names(1)).toEqual(['id', 'label', 'normal', 'x', 'y']);
  expect(names(3)).toEqual(['id', 'label', 'x', 'y']);
});

test('shows where the layout put a control the spec did not place', () => {
  expect([field(0, 'x').value, field(0, 'y').value]).toEqual(['1', '2']);
});

test('writes a number, and ignores one that is half typed', () => {
  expect(field(0, 'max').write('5')(spec).controls[0]).toMatchObject({ max: 5 });
  expect(field(0, 'max').write('-')(spec)).toBe(spec);
});

test('sets and clears a normal', () => {
  const cleared = field(2, 'normal').write('')(spec);

  expect(field(2, 'normal').options).toEqual(['', 'l']);
  expect(cleared.controls[2]).not.toHaveProperty('normal');
});

test('edits the module itself', () => {
  const hp = moduleFields(spec).find(({ name }) => name === 'hp')!;

  expect(hp.write('8')(spec).hp).toBe(8);
  expect(hp.write('0')(spec)).toBe(spec);
});

test.each([
  ['max', '1.5', true],
  ['max', '-', false],
  ['id', 'pitch', true],
  ['id', 'amount', true],
  ['id', 'l', false],
  ['id', 'No', false],
])('says whether %s may become "%s"', (name, text, allowed) => {
  expect(field(0, name).rules?.every(({ passes }) => passes(text))).toBe(allowed);
});
