import type { ModuleSpec } from '@patchable/spec';
import { describe, expect, test } from 'vitest';
import { instantiate, SpecError } from './instantiate.js';

const RATE = 48_000;

const tone: ModuleSpec = {
  name: 'Tone',
  controls: [{ id: 'out', kind: 'jack', dir: 'out' }],
  nodes: [{ id: 'osc', type: 'oscillator', params: { frequency: 440 } }],
  wires: [['osc.out', 'out']],
};

function offline(): OfflineAudioContext {
  return new OfflineAudioContext(1, RATE, RATE);
}

async function render(context: OfflineAudioContext): Promise<Float32Array> {
  const buffer = await context.startRendering();
  return buffer.getChannelData(0);
}

function peak(samples: Float32Array): number {
  return samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
}

/** Rising zero crossings, which over one second is the frequency in Hz. */
function cycles(samples: Float32Array): number {
  return samples.reduce(
    (count, sample, i) => count + (i > 0 && samples[i - 1]! < 0 && sample >= 0 ? 1 : 0),
    0,
  );
}

describe('instantiate', () => {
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
    const module = instantiate(tone, context);
    module.connect('out', context.destination);
    module.dispose();
    module.dispose();
    expect(() => module.connect('out', context.destination)).toThrow('disposed');
    expect(peak(await render(context))).toBe(0);
  });

  test('refuses an unknown jack', () => {
    const context = offline();
    expect(() => instantiate(tone, context).connect('nope', context.destination)).toThrow('nope');
  });

  test('throws the validation issues of an invalid spec', () => {
    const broken = { ...tone, wires: [['osc.nope', 'out']] };
    expect(() => instantiate(broken, offline())).toThrow(SpecError);
  });

  test('connects a node into a param', async () => {
    const context = offline();
    const vibrato: ModuleSpec = {
      ...tone,
      nodes: [...tone.nodes, { id: 'offset', type: 'constantSource', params: { offset: 440 } }],
      wires: [...tone.wires, ['offset.out', 'osc.frequency']],
    };
    instantiate(vibrato, context).connect('out', context.destination);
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
});
