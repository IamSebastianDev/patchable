import { expect, test } from 'vitest';
import { highlight } from '../../src/workshop/firmware/highlight.js';

const kinds = (code: string) =>
  highlight(code).flatMap(({ text, kind }) => (kind ? [[text, kind]] : []));

test('tells apart what is in the code, and gives it all back', () => {
  const code = "const gain = p[0] * 0.5; // loud\nshow('x1');\n";

  expect(kinds(code)).toEqual([
    ['const', 'keyword'],
    ['p', 'given'],
    ['0', 'number'],
    ['0.5', 'number'],
    ['// loud', 'comment'],
    ['show', 'given'],
    ["'x1'", 'string'],
  ]);
  expect(
    highlight(code)
      .map(({ text }) => text)
      .join(''),
  ).toBe(code);
});

test('finds nothing inside a name, and takes what is half typed to run on', () => {
  expect(kinds('outer1 = format;')).toEqual([]);
  expect(kinds('/* so far')).toEqual([['/* so far', 'comment']]);
  expect(kinds('"so far')).toEqual([['"so far', 'string']]);
});
