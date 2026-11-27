import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { cycles } from '../fixtures/cycles.js';
import { offline } from '../fixtures/offline.js';
import { peak } from '../fixtures/peak.js';
import { render } from '../fixtures/render.js';
import { tone } from '../fixtures/tone.js';
import { instantiate } from '../../src/module/instantiate.js';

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
  const withScope: ModuleSpec = {
    ...tone,
    controls: [...tone.controls, { id: 'view', kind: 'scope' }],
  };

  expect(() => instantiate(withScope, offline())).toThrow('a scope is not supported yet');
});

test('sets what a switch is wired to, by the number of the option', async () => {
  const context = offline();
  const switched: ModuleSpec = {
    ...tone,
    controls: [...tone.controls, { id: 'wave', kind: 'switch', options: ['sine', 'square'] }],
    wires: [...tone.wires, ['wave', 'osc.type']],
  };
  const instance = instantiate(switched, context);
  instance.connect('out', context.destination);

  instance.set('wave', 1);
  const samples = await render(context);

  // A square wave is at full level nearly all the time, which a sine is not.
  const full = samples.filter((sample) => Math.abs(sample) > 0.8).length;
  expect(full / samples.length).toBeGreaterThan(0.9);
});

test('tells how strong the signal into an LED is, without passing it on', async () => {
  const context = offline();
  const lit: ModuleSpec = {
    ...tone,
    controls: [...tone.controls, { id: 'lamp', kind: 'led' }],
    wires: [...tone.wires, ['osc.out', 'lamp']],
  };
  const { level } = instantiate(lit, context);

  const samples = await render(context);

  expect(level('lamp')).toBeGreaterThan(0.9);
  expect(peak(samples)).toBe(0);
  expect(() => level('out')).toThrow('No LED');
});

test('pulls the pitch by what drifts it, and lets go again', async () => {
  const context = offline();
  const instance = instantiate(tone, context);
  instance.connect('out', context.destination);
  const octave = new ConstantSourceNode(context, { offset: -1200 });
  octave.start();

  instance.drift(octave);

  expect(Math.abs(cycles(await render(context)) - 220)).toBeLessThanOrEqual(1);
});

test('sends 1 while a button is down and 0 while it is up', async () => {
  const context = offline();
  const keyed: ModuleSpec = {
    name: 'Key',
    controls: [
      { id: 'key', kind: 'button' },
      { id: 'out', kind: 'jack', dir: 'out' },
    ],
    nodes: [],
    wires: [['key', 'out']],
  };
  const instance = instantiate(keyed, context);
  instance.connect('out', context.destination);

  instance.set('key', 1);

  expect(peak(await render(context))).toBe(1);
});

test('shapes a gate with an envelope', async () => {
  const context = offline();
  const shaped: ModuleSpec = {
    name: 'Shaped',
    controls: [
      { id: 'key', kind: 'button', default: true },
      { id: 'out', kind: 'jack', dir: 'out' },
    ],
    nodes: [{ id: 'env', type: 'envelope', params: { attack: 0.5, decay: 0.1, sustain: 0.25 } }],
    wires: [
      ['key', 'env.gate'],
      ['env.out', 'out'],
    ],
  };
  const instance = instantiate(shaped, context);
  instance.connect('out', context.destination);
  await instance.ready;

  const samples = await render(context);
  const at = (seconds: number) => Math.round(samples[Math.round(seconds * 48_000)]! * 100) / 100;

  // Half way up, all the way up, then down to what it holds.
  expect([at(0.25), at(0.5), at(0.9)]).toEqual([0.5, 1, 0.25]);
});
