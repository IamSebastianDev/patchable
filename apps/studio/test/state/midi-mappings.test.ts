import { KeptRackSchema } from '@patchable/spec';
import * as v from 'valibot';
import { expect, test } from 'vitest';
import { toKept } from '../../src/state/to-kept.js';

const spec = {
  id: 'Test:Empty',
  name: 'Empty',
  creator: 'Test',
  controls: [],
  nodes: [],
  wires: [],
};
const module = { id: 'one', source: 'test', spec };
const mappings = { level: { device: 'Desk', channel: 1, cc: 7 } };

/** As it comes back from storage or a file. */
const reread = (kept: unknown) => v.parse(KeptRackSchema, JSON.parse(JSON.stringify(kept)));

test('keeps MIDI mappings through saving and reading', () => {
  const kept = reread(toKept({ modules: [{ ...module, mappings }], cables: [] }));

  expect(kept.modules[0]!.mappings).toEqual(mappings);
});

test('reads a rack kept without mappings', () => {
  const kept = reread(toKept({ modules: [module], cables: [] }));

  expect(kept.modules[0]).not.toHaveProperty('mappings');
});
