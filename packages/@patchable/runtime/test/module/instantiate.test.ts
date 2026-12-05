import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { instantiate } from '../../src/module/instantiate.js';
import { offline } from '../fixtures/offline.js';
import { render } from '../fixtures/render.js';
import { source } from '../fixtures/source.js';

test.each([
  [undefined, 0.5],
  [0.25, 0.25],
  [2, 1],
])('maps panel value %s to its wired native parameter', async (value, expected) => {
  const context = offline();
  const module = instantiate(source, context);
  module.connect('out', context.destination);
  if (value !== undefined) module.set('level', value);

  expect((await render(context)).every((sample) => sample === expected)).toBe(true);
  module.dispose();
});

test('stays silent until the output jack is connected', async () => {
  const context = offline();
  const module = instantiate(source, context);

  expect((await render(context)).every((sample) => sample === 0)).toBe(true);
  module.dispose();
});

test('disconnects an output cable safely more than once', async () => {
  const context = offline();
  const module = instantiate(source, context);
  const disconnect = module.connect('out', context.destination);

  disconnect();
  disconnect();

  expect((await render(context)).every((sample) => sample === 0)).toBe(true);
  module.dispose();
});

test('disposes the graph safely more than once and refuses new connections', async () => {
  const context = offline();
  const module = instantiate(source, context);
  module.connect('out', context.destination);

  module.dispose();
  module.dispose();

  expect((await render(context)).every((sample) => sample === 0)).toBe(true);
  expect(() => module.connect('out', context.destination)).toThrow('disposed');
  expect(() => module.inlet('missing')).toThrow('disposed');
});

test('refuses an unknown output jack', () => {
  const context = offline();
  const module = instantiate(source, context);

  expect(() => module.connect('missing', context.destination)).toThrow('missing');
  module.dispose();
});

test('refuses a module with invalid wiring', () => {
  const broken = { ...source, wires: [['value.missing', 'out']] };

  expect(() => instantiate(broken, offline())).toThrow(
    expect.objectContaining({
      name: 'SpecError',
      issues: [expect.objectContaining({ code: 'unknown-endpoint' })],
    }),
  );
});

test('routes a node output to the native parameter named by a wire', async () => {
  const context = offline();
  const added: ModuleSpec = {
    ...source,
    nodes: [...source.nodes, { id: 'offset', type: 'constantSource', params: { offset: 0.25 } }],
    wires: [...source.wires, ['offset.out', 'value.offset']],
  };
  const module = instantiate(added, context);
  module.connect('out', context.destination);

  expect((await render(context)).every((sample) => sample === 0.75)).toBe(true);
  module.dispose();
});

test.each([0, 1])('routes a panel button at %s through its output jack', async (value) => {
  const context = offline();
  const button: ModuleSpec = {
    id: 'Test:Button',
    name: 'Button',
    creator: 'Test',
    controls: [
      { id: 'press', kind: 'button' },
      { id: 'out', kind: 'jack', dir: 'out' },
    ],
    nodes: [],
    wires: [['press', 'out']],
  };
  const module = instantiate(button, context);
  module.connect('out', context.destination);
  module.set('press', value);

  expect((await render(context)).every((sample) => sample === value)).toBe(true);
  module.dispose();
});
