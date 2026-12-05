import { instantiate } from '@patchable/runtime';
import { expect } from 'vitest';
import { take } from '../../src/kirie/take/take.js';

type Options = {
  readonly inputs?: Readonly<Record<string, Float32Array>>;
  readonly values?: Readonly<Record<string, number>>;
  readonly output?: 'out1' | 'out2';
};

export const LENGTH = 4800;

// Explicit test settings allow the instrument's starting sound to change.
const settings = { level1: 0, amount1: 1, level2: 0, amount2: 1 };

/** Play plain signal fixtures through the module. */
export const renderTake = async ({ inputs = {}, values = {}, output = 'out1' }: Options) => {
  const context = new OfflineAudioContext(1, LENGTH, 48000);
  const module = instantiate(take, context);
  Object.entries({ ...settings, ...values }).forEach(([control, value]) =>
    module.set(control, value),
  );
  module.connect(output, context.destination);

  const sources = Object.entries(inputs).map(([jack, samples]) => {
    const buffer = context.createBuffer(1, LENGTH, 48000);
    buffer.getChannelData(0).set(samples);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const inlet = module.inlet(jack);
    inlet.occupy();
    source.connect(inlet.node);
    source.start();
    return source;
  });

  try {
    await module.ready;
    const rendered = await context.startRendering();
    expect(module.faults()).toEqual({});

    return rendered.getChannelData(0);
  } finally {
    module.dispose();
    sources.forEach((source) => source.disconnect());
  }
};
