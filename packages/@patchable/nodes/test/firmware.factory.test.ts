import { expect, test } from 'vitest';
import type { TextView } from '@patchable/spec';
import { factories } from '../src/registry.factory.js';
import { offline } from './fixtures/offline.js';
import { render } from './fixtures/render.js';

type Params = Readonly<Record<string, number>>;

// A report and a view are still on their way from the audio thread.
const arrive = () => new Promise((resolve) => setTimeout(resolve, 200));

/** Runs code for a tenth of a second, and gives what came out and was said. */
const run = async (code: string, params: Params = {}) => {
  const context = offline();
  const node = factories.firmware(context, params, code);
  node.outputs['out1']!.connect(context.destination);
  await node.ready;

  const samples = await render(context);
  await arrive();

  return { samples, fault: node.fault!(), view: node.view!() };
};

test('returns a number for the first output, working it out from the values', async () => {
  const { samples, fault } = await run('return p[0] + p[1];', { p1: 0.25, p2: 0.5 });

  expect([samples[0], samples.at(-1), fault]).toEqual([0.75, 0.75, undefined]);
});

test('keeps its state from one sample to the next, and hears its inputs', async () => {
  const context = offline();
  const code =
    'if (rising(0, inputs[2])) state.count = (state.count ?? 0) + 1; out[0] = state.count;';
  const node = factories.firmware(context, {}, code);
  const pulse = new ConstantSourceNode(context, { offset: 1 });
  node.inputs['in3']!.connect!(pulse);
  pulse.start();
  node.outputs['out1']!.connect(context.destination);
  await node.ready;

  // One rise, however long it stays up.
  expect((await render(context)).at(-1)).toBe(1);
});

test('holds what it puts out to a sensible range', async () => {
  expect((await run('return 1000;')).samples.at(-1)).toBe(10);
  expect((await run('return NaN;')).samples.at(-1)).toBe(0);
});

test('shows text on its view', async () => {
  const { view } = await run('show("HI");');

  expect(view).toEqual({ kind: 'text', text: 'HI' } satisfies TextView);
});

test('says which line does not run, and goes silent', async () => {
  const { samples, fault } = await run('const a = 1;\nreturn missing + a;');

  expect(fault).toEqual({ message: 'ReferenceError: missing is not defined', line: 2 });
  expect(samples.at(-1)).toBe(0);
});

test('says what does not compile', async () => {
  const { fault } = await run('return +;');

  expect(fault?.message).toMatch(/^SyntaxError/);
  expect(fault?.line).toBeUndefined();
});

test('keeps playing the old code when new code does not compile', async () => {
  const context = offline(0.5);
  const node = factories.firmware(context, {}, 'return 0.5;');
  node.outputs['out1']!.connect(context.destination);
  await node.ready;
  const rendered = render(context);
  node.rewrite!('return +;');

  expect((await rendered).at(-1)).toBe(0.5);
  await arrive();
  expect(node.fault!()?.message).toMatch(/^SyntaxError/);
});

test('runs with no cable on any output, so that it can still show and say', async () => {
  const context = offline();
  const node = factories.firmware(context, {}, 'show("ON"); missing();');
  await node.ready;
  await context.startRendering();
  await arrive();

  expect(node.fault!()?.message).toMatch(/^ReferenceError/);
});
