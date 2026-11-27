import { grain } from '@grainular/grains';
import { expect, test } from 'vitest';
import { createFieldGrains } from '../../src/workshop/create-field-grains.js';

/** One field over a number that only takes digits, and a log of what was written. */
const setup = () => {
  const state = grain('1');
  const written: string[] = [];

  const fields = createFieldGrains({
    sources: [state],
    current: () => [{ name: 'max', value: state(), write: () => (spec) => spec }],
    write: ({ text }) => {
      written.push(text);
      if (/^\d+$/.test(text)) state.set(text);
    },
  });

  return { state, written, fields, value: fields.grainFor('max') };
};

test('hands out one grain per field', () => {
  const { fields, value } = setup();

  expect(fields.grainFor('max')).toBe(value);
});

test('writes what is typed, once', () => {
  const { state, written, value } = setup();

  value.set('5');

  expect(state()).toBe('5');
  expect(written).toEqual(['5']);
});

test('follows the state without writing it back', () => {
  const { state, written, value } = setup();

  state.set('7');

  expect(value()).toBe('7');
  expect(written).toEqual([]);
});

test('puts the real value back for one that is refused', () => {
  const { value } = setup();
  const shown: string[] = [];
  value.subscribe((next) => shown.push(next));

  value.set('lots');

  expect(value()).toBe('1');
  expect(shown.at(-1)).toBe('1');
});

test('stops following once stopped', () => {
  const { state, fields, value } = setup();

  fields.stop();
  state.set('9');

  expect(value()).toBe('1');
});
