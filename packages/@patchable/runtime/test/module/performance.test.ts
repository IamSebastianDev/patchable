import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { instantiate } from '../../src/module/instantiate.js';
import { offline } from '../fixtures/offline.js';
import { render } from '../fixtures/render.js';
import { tone } from '../fixtures/tone.js';

/** A tone into one lamp that follows it, and one that has to stay. */
const lit: ModuleSpec = {
  ...tone,
  controls: [
    ...tone.controls,
    { id: 'follows', kind: 'led' },
    { id: 'stays', kind: 'led', essential: true },
  ],
  wires: [...tone.wires, ['osc.out', 'follows'], ['osc.out', 'stays']],
};

test('puts out the lamps that only follow a signal, and keeps the essential ones', async () => {
  const context = offline();
  const { darken, level } = instantiate(lit, context);

  darken(true);
  await render(context);

  expect(level('follows')).toBe(0);
  expect(level('stays')).toBeGreaterThan(0.9);
});

test('lights them again', async () => {
  const context = offline();
  const { darken, level } = instantiate(lit, context);

  darken(true);
  darken(false);
  await render(context);

  expect(level('follows')).toBeGreaterThan(0.9);
});
