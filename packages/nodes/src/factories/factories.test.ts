import type { NodeManifest } from '@patchable/spec';
import { describe, expect, test } from 'vitest';
import { manifests, MAX_DELAY_SECONDS } from '../manifests/index.js';
import { factories } from './index.js';
import type { NodeInstance, Params } from './instance.js';

const RATE = 48_000;
const types = Object.values(manifests).map((manifest) => manifest.type);

function offline(seconds = 0.1): OfflineAudioContext {
  return new OfflineAudioContext(1, Math.round(RATE * seconds), RATE);
}

async function render(context: OfflineAudioContext): Promise<Float32Array> {
  const buffer = await context.startRendering();
  return buffer.getChannelData(0);
}

function peak(samples: Float32Array): number {
  return samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
}

function output(instance: NodeInstance): AudioNode {
  return instance.outputs['out']!;
}

function signalInput(instance: NodeInstance, name: string): AudioNode {
  const binding = instance.inputs[name];
  if (binding?.type !== 'sig') throw new Error(`${name} is not a signal input`);
  return binding.node;
}

function kinds(ports: Readonly<Record<string, { readonly type: string }>>) {
  return Object.fromEntries(Object.entries(ports).map(([name, port]) => [name, port.type]));
}

describe.each(types)('%s', (type) => {
  const manifest: NodeManifest = manifests[type];
  const ports = Object.entries(manifest.inputs);

  test('exposes exactly the ports of its manifest', () => {
    const instance = factories[type](offline());
    expect(kinds(instance.inputs)).toEqual(kinds(manifest.inputs));
    expect(Object.keys(instance.outputs)).toEqual(Object.keys(manifest.outputs));
  });

  test('has the same param defaults as the browser', () => {
    const { inputs } = factories[type](offline());
    const declared = ports.flatMap(([name, port]) =>
      port.type === 'param' ? [[name, port.default]] : [],
    );
    const actual = declared.map(([name]) => {
      const binding = inputs[String(name)];
      return [name, binding?.type === 'param' ? binding.param.value : undefined];
    });
    expect(actual).toEqual(declared);
  });

  test('accepts every enum option and nothing else', () => {
    const { inputs } = factories[type](offline());
    const setters = ports.flatMap(([name, port]) => {
      const binding = inputs[name];
      return port.type === 'enum' && binding?.type === 'enum'
        ? [{ set: binding.set, options: port.options }]
        : [];
    });
    for (const { set, options } of setters) {
      expect(() => options.forEach(set)).not.toThrow();
      expect(() => set('nope')).toThrow(RangeError);
    }
  });

  test('can be disposed twice', () => {
    const instance = factories[type](offline());
    instance.dispose();
    expect(() => instance.dispose()).not.toThrow();
  });
});

test('applies starting values', async () => {
  const context = offline();
  const source = factories.constantSource(context, { offset: 0.5 });
  const amp = factories.gain(context, { gain: 0.5 });
  output(source).connect(signalInput(amp, 'in'));
  output(amp).connect(context.destination);
  expect(peak(await render(context))).toBeCloseTo(0.25);
});

test('starts sources', async () => {
  const context = offline();
  output(factories.oscillator(context)).connect(context.destination);
  expect(peak(await render(context))).toBeGreaterThan(0.9);
});

test('is silent after dispose', async () => {
  const context = offline();
  const source = factories.constantSource(context);
  output(source).connect(context.destination);
  source.dispose();
  expect(peak(await render(context))).toBe(0);
});

test('delays a signal by up to the maximum', async () => {
  const context = offline(MAX_DELAY_SECONDS + 0.1);
  const source = factories.constantSource(context);
  const line = factories.delay(context, { delayTime: MAX_DELAY_SECONDS });
  output(source).connect(signalInput(line, 'in'));
  output(line).connect(context.destination);
  const samples = await render(context);
  expect(peak(samples.subarray(0, RATE * MAX_DELAY_SECONDS - 128))).toBe(0);
  expect(samples.at(-1)).toBeCloseTo(1);
});

test.each<Params>([{ nope: 1 }, { gain: 'loud' }, { in: 1 }, { toString: 1 }])(
  'refuses the params %j',
  (params) => {
    expect(() => factories.gain(offline(), params)).toThrow(TypeError);
  },
);
