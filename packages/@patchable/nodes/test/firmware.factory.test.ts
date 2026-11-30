import { expect, test } from 'vitest';
import type { TextView, TracesView } from '@patchable/spec';
import { factories } from '../src/registry.factory.js';
import { offline } from './fixtures/offline.js';
import { render } from './fixtures/render.js';

type Params = Readonly<Record<string, number>>;

const isTraces = (told: unknown): told is TracesView =>
  typeof told === 'object' && told !== null && 'points' in told;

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
  expect((await run('return -Infinity;')).samples.at(-1)).toBe(0);
  expect((await run('return -1000;')).samples.at(-1)).toBe(-10);
});

test('hands every sample its inputs anew, silent where nothing is patched', async () => {
  const { samples } = await run('const heard = inputs[0]; inputs[0] = 1; return heard + 0.25;');

  expect([samples[0], samples[1], samples.at(-1)]).toEqual([0.25, 0.25, 0.25]);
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

  expect(fault).toEqual({ message: 'SyntaxError: Unexpected token', line: 1 });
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

test.each([
  ['while', 'while (true) {}'],
  ['for', 'for (;;);'],
  ['do', 'do state.n = 1; while (true);'],
  ['nested, with the error caught', 'while (true) { try { while (true) {} } catch {} }'],
])('stops a loop that does not end: %s', async (_name, code) => {
  const { fault, samples } = await run(`\n${code}\nreturn 1;`);

  expect(fault).toEqual({ message: 'RangeError: a loop ran too long', line: 2 });
  expect(samples.at(-1)).toBe(0);
});

test('lets loops that end run as they are', async () => {
  const code = `let sum = 0;
outer: for (const a of [1, 2]) for (let i = 0; i < 9; i += 1) {
  if (i > a) continue outer;
  sum += 1;
}
return sum / 10;`;
  const { fault, samples } = await run(code);

  expect([fault, samples.at(-1)]).toEqual([undefined, 0.5]);
});

test('has room to fill a long memory at once', async () => {
  const code = `state.tape ??= Array.from({ length: 96000 }, () => 0);
if (!state.ready) for (let i = 0; i < 96000; i += 1) state.tape[i] = 0.5;
state.ready = true;
return state.tape[95999];`;
  const { fault, samples } = await run(code);

  expect([fault, samples.at(-1)]).toEqual([undefined, 0.5]);
});

test('sets up once, and then runs what it returns for every sample', async () => {
  const code = `state.setups = (state.setups ?? 0) + 1;
let samples = 0;
const half = (value) => value / 2;

return () => {
  samples += 1;
  out[1] = samples;
  return half(state.setups);
};`;
  const { samples, fault } = await run(code);

  expect([fault, samples[0], samples.at(-1)]).toEqual([undefined, 0.5, 0.5]);
});

test('says which line of the setting up went wrong', async () => {
  const { fault } = await run('const table = missing;\nreturn () => table;');

  expect(fault).toEqual({ message: 'ReferenceError: missing is not defined', line: 1 });
});

test('guards the loops of what is returned', async () => {
  const { fault } = await run('return () => {\n  while (true) {}\n};');

  expect(fault).toEqual({ message: 'RangeError: a loop ran too long', line: 2 });
});

test('draws lists of levels as lines, keeping the extremes of long ones', async () => {
  const code = `const wave = Float32Array.from({ length: 1024 }, (_, i) => (i % 4 === 1 ? 1 : -0.5));
return () => plot(wave);`;
  const { view } = await run(code);
  if (!isTraces(view)) throw new Error('No traces were drawn.');

  expect([view.kind, view.points, view.filled, view.b]).toEqual(['traces', 256, 256, undefined]);
  expect(Array.from(view.a!.slice(0, 2))).toEqual([-0.5, 1]);
});

test('stands levels side by side as bars, held between empty and full', async () => {
  const { view } = await run('bars([0.5, 2, -1, NaN]);');

  expect(view).toEqual({ kind: 'bars', values: Float32Array.from([0.5, 1, 0, 0]) });
});

test('says what the code keeps, and is handed it back when it starts', async () => {
  const code =
    'return () => (keep.count = (keep.count ?? 5) + (state.once ? 0 : (state.once = 1)));';
  const context = offline();
  const node = factories.firmware(context, {}, code);
  node.outputs['out1']!.connect(context.destination);
  await node.ready;
  await render(context);
  await arrive();
  const said = node.chosen!();

  expect(said).toEqual({ item: 'keep', value: '{"count":6}' });
  // Nothing is said twice.
  expect(node.chosen!()).toBeUndefined();

  const again = offline();
  const next = factories.firmware(again, {}, code);
  next.choose!('keep', said!.value);
  next.outputs['out1']!.connect(again.destination);
  await next.ready;

  expect((await render(again)).at(-1)).toBe(7);
});
