import { grundtonAmp } from '@patchable/modules';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { unknownCode } from '../../src/share/unknown-code.js';

const coded = (name: string, code: string): ModuleSpec => ({
  ...grundtonAmp,
  name,
  nodes: [{ id: 'dsp', type: 'firmware', code }],
});

test('asks about nothing for modules without code of their own', () => {
  expect(unknownCode([grundtonAmp], [])).toEqual([]);
});

test('names a module that brings code not run here before', () => {
  const brought = coded('Stranger', 'out[0] = 1;');

  expect(unknownCode([brought], [grundtonAmp])).toEqual([
    { name: 'Stranger', code: ['out[0] = 1;'] },
  ]);
});

test('trusts code that a module here already runs, under whatever name', () => {
  const brought = coded('Copy', 'out[0] = 1;');

  expect(unknownCode([brought], [coded('Mine', 'out[0] = 1;')])).toEqual([]);
});
