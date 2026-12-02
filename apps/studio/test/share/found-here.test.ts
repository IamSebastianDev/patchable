import { expect, test } from 'vitest';
import { foundHere } from '../../src/share/found-here.js';

const module = (id: string, source: string) => ({ id, source, values: {} });
const here = (source: string, name: string) => ({ source, spec: { id: name, name } });

const rack = {
  screws: 'knurled' as const,
  cables: [],
  modules: [
    module('psu', 'builtin:Grundton Power'),
    module('mine', 'a1b2'),
    module('theirs', 'folder:tuesday.json'),
  ],
  wired: { psu: ['theirs', 'mine'] },
};
const names = {
  'builtin:Grundton Power': 'Grundton Power',
  a1b2: 'Drone Box',
  'folder:tuesday.json': 'Tuesday',
};

test('takes a module by its source, or by its name where it goes by another', () => {
  const found = foundHere({
    rack,
    names,
    here: [
      here('builtin:Grundton Power', 'Grundton Power'),
      here('c3d4', 'Drone Box'),
      here('folder:tuesday.json', 'Renamed since'),
    ],
  });

  expect(found.rack.modules.map(({ id, source }) => [id, source])).toEqual([
    ['psu', 'builtin:Grundton Power'],
    ['mine', 'c3d4'],
    ['theirs', 'folder:tuesday.json'],
  ]);
  expect(found.missing).toEqual([]);
});

test('leaves out what is not here, names it, and empties its header', () => {
  const found = foundHere({
    rack,
    names,
    here: [here('builtin:Grundton Power', 'Grundton Power')],
  });

  expect(found.rack.modules.map(({ id }) => id)).toEqual(['psu']);
  expect(found.rack.wired).toEqual({ psu: ['', ''] });
  expect(found.missing).toEqual(['Drone Box', 'Tuesday']);
});

test('matches a shared module by its identity and refuses ambiguous names', () => {
  const sameName = [
    { source: 'one', spec: { id: '1U:MULT', name: 'MULT' } },
    { source: 'two', spec: { id: 'TNY:MULT', name: 'MULT' } },
  ];
  const asked = { ...rack, modules: [module('mult', 'remote')] };
  expect(
    foundHere({ rack: asked, names: { remote: 'TNY:MULT' }, here: sameName }).rack.modules[0]
      ?.source,
  ).toBe('two');
  expect(foundHere({ rack: asked, names: { remote: 'MULT' }, here: sameName }).missing).toEqual([
    'MULT',
  ]);
});

test('leaves old built-in sources unresolved', () => {
  const asked = { ...rack, modules: [module('osc', 'builtin:Grundton Oscillator')] };
  const found = foundHere({
    rack: asked,
    names: { 'builtin:Grundton Oscillator': 'Grundton Oscillator' },
    here: [
      {
        source: 'builtin:Grundton:Oscillator',
        spec: { id: 'Grundton:Oscillator', name: 'Oscillator' },
      },
    ],
  });
  expect(found.rack.modules).toEqual([]);
});
