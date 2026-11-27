import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { cycles } from '../testing/cycles.test.fixture.js';
import { offline } from '../testing/offline.test.fixture.js';
import { peak } from '../testing/peak.test.fixture.js';
import { render } from '../testing/render.test.fixture.js';
import { tone } from '../testing/tone.test.fixture.js';
import { instantiate } from './instantiate.js';

test('plays a 440 Hz tone through its output jack', async () => {
  const context = offline();
  instantiate(tone, context).connect('out', context.destination);
  const samples = await render(context);

  expect(peak(samples)).toBeGreaterThan(0.9);
  expect(Math.abs(cycles(samples) - 440)).toBeLessThanOrEqual(1);
});

test('stays silent until the jack is connected', async () => {
  const context = offline();
  instantiate(tone, context);

  expect(peak(await render(context))).toBe(0);
});

test('is silent after dispose, and refuses to reconnect', async () => {
  const context = offline();
  const { connect, dispose } = instantiate(tone, context);

  connect('out', context.destination);
  dispose();
  dispose();

  expect(() => connect('out', context.destination)).toThrow('disposed');
  expect(peak(await render(context))).toBe(0);
});

test('refuses an unknown jack', () => {
  const context = offline();
  const { connect } = instantiate(tone, context);

  expect(() => connect('nope', context.destination)).toThrow('nope');
});

test('throws the validation issues of an invalid spec', () => {
  const broken = { ...tone, wires: [['osc.nope', 'out']] };

  expect(() => instantiate(broken, offline())).toThrow(
    expect.objectContaining({
      name: 'SpecError',
      issues: [expect.objectContaining({ code: 'unknown-endpoint' })],
    }),
  );
});

test('connects a node into a param', async () => {
  const context = offline();
  const doubled: ModuleSpec = {
    ...tone,
    nodes: [...tone.nodes, { id: 'offset', type: 'constantSource', params: { offset: 440 } }],
    wires: [...tone.wires, ['offset.out', 'osc.frequency']],
  };
  instantiate(doubled, context).connect('out', context.destination);

  expect(Math.abs(cycles(await render(context)) - 880)).toBeLessThanOrEqual(1);
});

test('says so when a valid spec needs something not built yet', () => {
  const withKnob: ModuleSpec = {
    ...tone,
    controls: [...tone.controls, { id: 'tune', kind: 'knob', min: 20, max: 2000, default: 440 }],
    wires: [...tone.wires, ['tune', 'osc.frequency']],
  };

  expect(() => instantiate(withKnob, offline())).toThrow('only output jacks');
});
